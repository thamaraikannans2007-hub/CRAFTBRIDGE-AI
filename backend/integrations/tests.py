from io import BytesIO
from pathlib import Path
from tempfile import gettempdir

from django.core.files.base import ContentFile
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from products.models import Category, Product, ProductImage


@override_settings(
    MEDIA_ROOT=Path(gettempdir()) / "craftbridge-marketplace-integration-tests",
    SUPABASE_URL="",
    SUPABASE_SERVICE_ROLE_KEY="",
    SUPABASE_BUCKET="",
)
class MarketplacePublishingIntegrationTests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("publisher@example.com", "StrongPassphrase!274", role="artisan")
        self.other = User.objects.create_user("other-publisher@example.com", "StrongPassphrase!274", role="artisan")
        self.customer = User.objects.create_user("marketplace-customer@example.com", "StrongPassphrase!274", role="customer")
        self.category = Category.objects.create(name="Pottery", slug="pottery")
        self.product = Product.objects.create(
            owner=self.artisan,
            category=self.category,
            title="Handmade clay water pot",
            description="A water pot made by hand from clay.",
            price="899.00",
            stock_quantity=3,
            tags=["pottery"],
            keywords=["clay pot"],
        )
        buffer = BytesIO()
        Image.new("RGB", (32, 24), color="sienna").save(buffer, format="PNG")
        image = ProductImage(product=self.product, image_type=ProductImage.ImageType.PNG)
        image.original_image.save("publisher-product.png", ContentFile(buffer.getvalue()), save=False)
        image.original_image_url = image.original_image.url
        image.save()

    def publish_product(self):
        self.client.force_authenticate(self.artisan)
        return self.client.post(f"/api/products/{self.product.pk}/publish/", {}, format="json")

    def test_craftbridge_publish_is_idempotent_and_visible_in_channel_overview(self):
        first = self.publish_product()
        second = self.publish_product()
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(first.data["status"], "PUBLISHED")
        self.assertTrue(first.data["public_url"])
        self.assertEqual(self.product.channel_listings.count(), 1)
        listing = self.product.channel_listings.get(marketplace="craftbridge")
        self.assertEqual(listing.status, "published")
        self.assertEqual(listing.sync_logs.count(), 1)

        overview = self.client.get(f"/api/integrations/marketplaces/?product_id={self.product.pk}")
        self.assertEqual(overview.status_code, status.HTTP_200_OK)
        craftbridge = next(channel for channel in overview.data["channels"] if channel["key"] == "craftbridge")
        self.assertEqual(craftbridge["status"], "PUBLISHED")

    def test_external_export_is_owner_scoped_and_never_claims_external_publish(self):
        self.publish_product()
        response = self.client.post(
            "/api/integrations/marketplaces/amazon/export/",
            {"product_id": self.product.pk},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        export = response.data["export"]
        self.assertEqual(export["status"], "manual_action_required")
        self.assertFalse(export["external_published"])
        self.assertEqual(export["product"]["title"], self.product.title)
        self.assertEqual(export["product"]["selling_price"], "899.00")
        self.assertNotIn("sku", export["product"])

        listing = self.product.channel_listings.get(marketplace="amazon")
        self.assertEqual(listing.status, "manual_action_required")
        self.assertFalse(listing.external_listing_id)
        self.assertFalse(listing.external_product_url)
        self.assertEqual(listing.sync_logs.count(), 1)
        self.assertEqual(listing.sync_logs.get().result, "manual_action_required")

        self.client.force_authenticate(self.other)
        hidden = self.client.post(
            "/api/integrations/marketplaces/amazon/export/",
            {"product_id": self.product.pk},
            format="json",
        )
        self.assertEqual(hidden.status_code, status.HTTP_404_NOT_FOUND)

    def test_external_export_requires_craftbridge_publication_and_rejects_unknown_provider(self):
        self.client.force_authenticate(self.artisan)
        draft_export = self.client.post(
            "/api/integrations/marketplaces/flipkart/export/",
            {"product_id": self.product.pk},
            format="json",
        )
        self.assertEqual(draft_export.status_code, status.HTTP_400_BAD_REQUEST)

        self.publish_product()
        unknown = self.client.post(
            "/api/integrations/marketplaces/unknown/export/",
            {"product_id": self.product.pk},
            format="json",
        )
        self.assertEqual(unknown.status_code, status.HTTP_400_BAD_REQUEST)

    def test_marketplace_overview_does_not_expose_other_artisan_products(self):
        self.client.force_authenticate(self.other)
        response = self.client.get(f"/api/integrations/marketplaces/?product_id={self.product.pk}")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_customer_cannot_publish_or_export(self):
        self.client.force_authenticate(self.customer)
        publish = self.client.post(f"/api/products/{self.product.pk}/publish/", {}, format="json")
        export = self.client.post(
            "/api/integrations/marketplaces/amazon/export/",
            {"product_id": self.product.pk},
            format="json",
        )
        self.assertEqual(publish.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(export.status_code, status.HTTP_403_FORBIDDEN)
