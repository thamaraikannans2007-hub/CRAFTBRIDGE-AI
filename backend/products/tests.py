from io import BytesIO
from pathlib import Path
from tempfile import gettempdir
from unittest.mock import Mock, patch

from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from config.throttles import LoggedScopedRateThrottle
from .models import Category, Product, ProductImage
from .storage import ProductImageStorage, StorageUploadError


def image_upload(name="craft.png", format="PNG"):
    buffer = BytesIO()
    Image.new("RGB", (32, 24), color="red").save(buffer, format=format)
    return SimpleUploadedFile(name, buffer.getvalue(), content_type=f"image/{format.lower()}")


@override_settings(
    MEDIA_ROOT=Path(gettempdir()) / "craftbridge-test-media",
    SUPABASE_URL="",
    SUPABASE_SERVICE_ROLE_KEY="",
    SUPABASE_BUCKET="",
)
class ProductAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other = User.objects.create_user("other@example.com", "StrongPassphrase!274", role="artisan")
        self.customer = User.objects.create_user("customer@example.com", "StrongPassphrase!274", role="customer")
        self.category = Category.objects.create(name="Pottery", slug="pottery")
        self.payload = {"title": "Terracotta lamp", "description": "Hand-shaped and fired in a wood kiln.",
                        "price": "1250.00", "stock_quantity": 4, "category": self.category.id}

    def test_artisan_crud_and_publish_controls(self):
        self.client.force_authenticate(self.artisan)
        created = self.client.post("/api/products/", self.payload, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        product_id = created.data["id"]
        self.assertEqual(Product.objects.get(pk=product_id).owner, self.artisan)
        self.assertFalse(created.data["is_published"])
        rejected = self.client.post(f"/api/products/{product_id}/publish/")
        self.assertEqual(rejected.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("images", rejected.data)
        uploaded = self.client.post(f"/api/products/{product_id}/images/", {"image": image_upload()}, format="multipart")
        self.assertEqual(uploaded.status_code, status.HTTP_201_CREATED)
        published = self.client.post(f"/api/products/{product_id}/publish/")
        self.assertEqual(published.status_code, status.HTTP_200_OK)
        self.assertTrue(published.data["success"])
        self.assertEqual(published.data["status"], "PUBLISHED")
        self.assertEqual(published.data["product_id"], product_id)
        self.assertTrue(published.data["published_at"])
        self.assertIn(f"/marketplace/products/{product_id}", published.data["public_url"])
        self.assertTrue(published.data["is_published"])
        repeated_publish = self.client.post(f"/api/products/{product_id}/publish/")
        self.assertEqual(repeated_publish.status_code, status.HTTP_200_OK)
        self.assertEqual(Product.objects.get(pk=product_id).channel_listings.count(), 1)
        self.assertEqual(Product.objects.get(pk=product_id).channel_listings.get().sync_logs.count(), 1)
        updated = self.client.patch(f"/api/products/{product_id}/", {"price": "1350.00"}, format="json")
        self.assertEqual(updated.data["price"], "1350.00")
        unpublished = self.client.post(f"/api/products/{product_id}/unpublish/")
        self.assertFalse(unpublished.data["is_published"])

    def test_only_owner_artisan_can_publish_and_public_list_hides_drafts(self):
        self.client.force_authenticate(self.artisan)
        created = self.client.post("/api/products/", self.payload, format="json")
        product_id = created.data["id"]
        self.client.post(f"/api/products/{product_id}/images/", {"image": image_upload()}, format="multipart")

        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.post(f"/api/products/{product_id}/publish/").status_code, status.HTTP_404_NOT_FOUND)
        self.client.force_authenticate(self.customer)
        self.assertEqual(self.client.post(f"/api/products/{product_id}/publish/").status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(self.artisan)
        published = self.client.post(f"/api/products/{product_id}/publish/")
        self.assertEqual(published.status_code, status.HTTP_200_OK)
        owner_detail = self.client.get(f"/api/products/{product_id}/")
        self.assertEqual(owner_detail.status_code, status.HTTP_200_OK)
        self.assertTrue(owner_detail.data["is_published"])

        self.client.force_authenticate(user=None)
        public_list = self.client.get("/api/products/published/")
        self.assertEqual(public_list.status_code, status.HTTP_200_OK)
        ids = [item["id"] for item in public_list.data["results"]]
        self.assertIn(product_id, ids)
        buyer_catalog = self.client.get("/api/marketplace/products/")
        self.assertEqual(buyer_catalog.status_code, status.HTTP_200_OK)
        buyer_ids = [item["id"] for item in buyer_catalog.data["results"]]
        self.assertIn(product_id, buyer_ids)
        buyer_detail = self.client.get(f"/api/marketplace/products/{product_id}/")
        self.assertEqual(buyer_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(buyer_detail.data["id"], product_id)
        self.assertTrue(buyer_detail.data["is_published"])

    def test_product_without_category_cannot_be_published(self):
        product = Product.objects.create(owner=self.artisan, title="Vessel", description="Clay vessel", price="120")
        image = ProductImage(product=product, image_type=ProductImage.ImageType.PNG)
        image.original_image.save("uncategorized.png", image_upload(), save=False)
        image.save()
        self.client.force_authenticate(self.artisan)
        response = self.client.post(f"/api/products/{product.id}/publish/")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("category", response.data)

    def test_approved_product_saves_source_transcription_without_exposing_it_in_api_response(self):
        self.client.force_authenticate(self.artisan)
        transcription = "This is a handmade lamp. I made it from teak wood."

        created = self.client.post(
            "/api/products/",
            {**self.payload, "source_transcription": transcription},
            format="json",
        )

        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        product = Product.objects.get(pk=created.data["id"])
        self.assertEqual(product.source_transcription, transcription)
        self.assertNotIn("source_transcription", created.data)

        updated = self.client.patch(
            f"/api/products/{product.id}/",
            {"description": "Updated after artisan review."},
            format="json",
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        product.refresh_from_db()
        self.assertEqual(product.source_transcription, transcription)

    def test_source_transcription_length_is_limited(self):
        self.client.force_authenticate(self.artisan)
        response = self.client.post(
            "/api/products/",
            {**self.payload, "source_transcription": "x" * 16_001},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_artisan_cannot_mutate_another_artisans_product(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        self.client.force_authenticate(self.other)
        response = self.client.patch(f"/api/products/{product.id}/", {"title": "Taken"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(Product.objects.get(pk=product.pk).title, "Lamp")

    def test_customer_cannot_create_products(self):
        self.client.force_authenticate(self.customer)
        response = self.client.post("/api/products/", self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_can_select_and_download_enhanced_listing_image(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        image = ProductImage(product=product, image_type=ProductImage.ImageType.PNG)
        image.original_image.save("original.png", image_upload(), save=False)
        image.enhanced_image.save("enhanced.png", image_upload(name="enhanced.png"), save=False)
        image.original_image_url = image.original_image.url
        image.enhanced_image_url = image.enhanced_image.url
        image.enhanced_metadata = {"format": "PNG", "content_type": "image/png"}
        image.save()
        self.client.force_authenticate(self.artisan)

        selected = self.client.patch(f"/api/products/images/{image.id}/selection/", {"variant": "enhanced"}, format="json")
        download = self.client.get(f"/api/products/images/{image.id}/enhanced/download/")

        self.assertEqual(selected.status_code, status.HTTP_200_OK)
        self.assertEqual(selected.data["selected_variant"], "enhanced")
        self.assertEqual(selected.data["listing_image_url"], selected.data["enhanced_image_url"])
        self.assertEqual(download.status_code, status.HTTP_200_OK)
        self.assertIn("attachment", download["Content-Disposition"])
        self.assertTrue(b"".join(download.streaming_content).startswith(b"\x89PNG"))

    def test_artisan_cannot_select_another_users_image(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        image = ProductImage(product=product, image_type=ProductImage.ImageType.PNG)
        image.original_image.save("original.png", image_upload(), save=False)
        image.save()
        self.client.force_authenticate(self.other)
        response = self.client.patch(f"/api/products/images/{image.id}/selection/", {"variant": "original"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_owner_can_upload_validated_image_and_metadata_is_saved(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        self.client.force_authenticate(self.artisan)
        response = self.client.post(f"/api/products/{product.id}/images/", {"image": image_upload()}, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        stored = ProductImage.objects.get(product=product)
        self.assertEqual(stored.original_metadata["format"], "PNG")
        self.assertEqual(stored.original_metadata["width"], 32)
        self.assertTrue(stored.original_image_url)
        self.assertEqual(stored.image_type, ProductImage.ImageType.PNG)
        self.assertEqual(stored.processing_status, ProductImage.ProcessingStatus.PENDING)

    def test_upload_rejects_invalid_image_bytes(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        invalid = SimpleUploadedFile("image.png", b"not an image", content_type="image/png")
        self.client.force_authenticate(self.artisan)
        response = self.client.post(f"/api/products/{product.id}/images/", {"image": invalid}, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(ProductImage.objects.filter(product=product).exists())

    @override_settings(MAX_UPLOAD_SIZE=20)
    def test_upload_rejects_images_above_the_configured_size_limit(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        self.client.force_authenticate(self.artisan)
        response = self.client.post(f"/api/products/{product.id}/images/", {"image": image_upload()}, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(ProductImage.objects.filter(product=product).exists())

    def test_product_image_upload_is_rate_limited_per_user(self):
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        self.client.force_authenticate(self.artisan)
        cache.clear()
        try:
            with patch.dict(LoggedScopedRateThrottle.THROTTLE_RATES, {"product_upload": "1/hour"}):
                first = self.client.post(f"/api/products/{product.id}/images/", {"image": image_upload()}, format="multipart")
                second = self.client.post(f"/api/products/{product.id}/images/", {"image": image_upload()}, format="multipart")
            self.assertEqual(first.status_code, status.HTTP_201_CREATED)
            self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
            self.assertIn("Retry-After", second)
        finally:
            cache.clear()

    @override_settings(
        SUPABASE_URL="https://project.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY="test-only-storage-key",
        SUPABASE_BUCKET="craftbridge-test-images",
        SUPABASE_BUCKET_PUBLIC=False,
    )
    @patch("products.storage.requests.post")
    def test_supabase_image_upload_and_product_retrieval(self, post):
        upload_response = Mock()
        upload_response.raise_for_status.return_value = None
        sign_responses = []
        for token in ("stored", "upload-response", "detail-response"):
            signed = Mock()
            signed.raise_for_status.return_value = None
            signed.json.return_value = {
                "signedURL": f"/object/sign/craftbridge-test-images/products/original/item.png?token={token}"
            }
            sign_responses.append(signed)
        post.side_effect = [upload_response, *sign_responses]
        product = Product.objects.create(owner=self.artisan, title="Lamp", description="A lamp", price="120")
        self.client.force_authenticate(self.artisan)

        uploaded = self.client.post(f"/api/products/{product.id}/images/", {"image": image_upload()}, format="multipart")

        self.assertEqual(uploaded.status_code, status.HTTP_201_CREATED)
        image = ProductImage.objects.get(product=product)
        self.assertIn("token=stored", image.original_image_url)
        self.assertIn("token=upload-response", uploaded.data["original_image_url"])
        retrieved = self.client.get(f"/api/products/{product.id}/")
        self.assertEqual(retrieved.status_code, status.HTTP_200_OK)
        self.assertIn("token=detail-response", retrieved.data["images"][0]["original_image_url"])

        upload_url = post.call_args_list[0].args[0]
        headers = post.call_args_list[0].kwargs["headers"]
        self.assertIn("/storage/v1/object/craftbridge-test-images/products/original/", upload_url)
        self.assertEqual(headers["apikey"], "test-only-storage-key")
        self.assertNotIn("Authorization", headers)
        uploaded_bytes = post.call_args_list[0].kwargs["data"]
        self.assertIsInstance(uploaded_bytes, bytes)
        self.assertTrue(uploaded_bytes.startswith(b"\x89PNG"))


@override_settings(
    SUPABASE_URL="https://project.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY="test-only-storage-key",
    SUPABASE_BUCKET="craftbridge-test-images",
)
class SupabaseProductStorageTests(SimpleTestCase):
    @patch("products.storage.requests.get")
    def test_open_reads_private_objects_with_server_api_key(self, get):
        get.return_value = Mock(content=b"stored image bytes")
        get.return_value.raise_for_status.return_value = None

        content = ProductImageStorage().open("products/original/item.png")

        self.assertEqual(content.read(), b"stored image bytes")
        self.assertEqual(
            get.call_args.args[0],
            "https://project.supabase.co/storage/v1/object/authenticated/craftbridge-test-images/products/original/item.png",
        )
        self.assertEqual(get.call_args.kwargs["headers"], {"apikey": "test-only-storage-key"})

    @patch("products.storage.requests.post")
    def test_url_creates_a_short_lived_signed_url_for_private_bucket(self, post):
        post.return_value = Mock()
        post.return_value.raise_for_status.return_value = None
        post.return_value.json.return_value = {"signedURL": "/object/sign/craftbridge-test-images/item.png?token=short-lived"}

        url = ProductImageStorage().url("item.png")

        self.assertEqual(url, "https://project.supabase.co/storage/v1/object/sign/craftbridge-test-images/item.png?token=short-lived")
        self.assertEqual(post.call_args.kwargs["headers"], {"apikey": "test-only-storage-key"})
        self.assertEqual(post.call_args.kwargs["json"], {"expiresIn": 3600})

    @override_settings(SUPABASE_BUCKET_PUBLIC=True)
    def test_public_bucket_uses_a_stable_public_url(self):
        self.assertEqual(
            ProductImageStorage().url("item.png"),
            "https://project.supabase.co/storage/v1/object/public/craftbridge-test-images/item.png",
        )

    @override_settings(SUPABASE_BUCKET="")
    def test_incomplete_remote_configuration_fails_closed(self):
        with self.assertRaises(StorageUploadError):
            ProductImageStorage().save("products/original/item.png", ContentFile(b"image"))

    @patch("products.storage.requests.delete")
    def test_delete_uses_api_key_header_without_bearer_secret(self, delete):
        delete.return_value = Mock()
        delete.return_value.raise_for_status.return_value = None

        ProductImageStorage().delete("products/original/item.png")

        self.assertEqual(delete.call_args.kwargs["headers"], {"apikey": "test-only-storage-key"})
        self.assertEqual(delete.call_args.kwargs["json"], {"prefixes": ["products/original/item.png"]})
