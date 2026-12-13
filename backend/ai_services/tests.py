from pathlib import Path
from tempfile import gettempdir
from unittest.mock import Mock, patch

from django.test import override_settings
from io import BytesIO
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from products.models import Product, ProductImage
from products.tests import image_upload
from .huggingface_spaces import RemoteSpaceJob, SpaceImageResult
from .models import AIProcessingJob


@override_settings(
    MEDIA_ROOT=Path(gettempdir()) / "craftbridge-ai-test-media",
    SUPABASE_URL="",
    SUPABASE_SERVICE_ROLE_KEY="",
    SUPABASE_BUCKET="",
)
class AIServicesAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other = User.objects.create_user("other@example.com", "StrongPassphrase!274", role="artisan")
        self.product = Product.objects.create(
            owner=self.artisan,
            title="Clay lamp",
            description="A hand formed lamp",
            price="750",
        )

    @override_settings(AI_PROVIDER_URL="", AI_PROVIDER_API_KEY="")
    def test_unconfigured_description_provider_persists_failed_job(self):
        self.client.force_authenticate(self.artisan)
        response = self.client.post(
            "/api/ai/generate-description/", {"product_id": self.product.id}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        job = AIProcessingJob.objects.get()
        self.assertEqual(job.status, AIProcessingJob.Status.FAILED)
        self.assertEqual(job.error_code, "integration_not_configured")

    @override_settings(AI_PROVIDER_URL="https://ai.example.test", AI_PROVIDER_API_KEY="test-secret")
    @patch("ai_services.providers.requests.post")
    def test_description_uses_configured_text_provider(self, post):
        provider_response = Mock()
        provider_response.json.return_value = {"description": "A kiln-fired clay lamp shaped by hand."}
        provider_response.raise_for_status.return_value = None
        post.return_value = provider_response

        self.client.force_authenticate(self.artisan)
        response = self.client.post(
            "/api/ai/generate-description/", {"product_id": self.product.id}, format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], AIProcessingJob.Status.SUCCEEDED)
        self.assertEqual(response.data["result_payload"]["description"], "A kiln-fired clay lamp shaped by hand.")
        post.assert_called_once()

    def test_artisan_cannot_generate_description_for_another_artisans_product(self):
        self.client.force_authenticate(self.other)
        response = self.client.post(
            "/api/ai/generate-description/", {"product_id": self.product.id}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(AIProcessingJob.objects.exists())


@override_settings(
    MEDIA_ROOT=Path(gettempdir()) / "craftbridge-image-cleanup-tests",
    SUPABASE_URL="",
    SUPABASE_SERVICE_ROLE_KEY="",
    SUPABASE_BUCKET="",
)
class ImageEnhancementAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("image-artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other = User.objects.create_user("image-other@example.com", "StrongPassphrase!274", role="artisan")
        self.product = Product.objects.create(
            owner=self.artisan,
            title="Clay bowl",
            description="Hand-turned bowl",
            price="500",
        )
        self.image = ProductImage(product=self.product, image_type=ProductImage.ImageType.PNG)
        self.image.original_image.save("original.png", image_upload(), save=False)
        self.image.original_image_url = self.image.original_image.url
        self.image.save()

    @staticmethod
    def png_bytes(color="blue"):
        buffer = BytesIO()
        Image.new("RGB", (64, 48), color=color).save(buffer, format="PNG")
        return buffer.getvalue()

    @patch("ai_services.image_enhancement.HuggingFaceSpaceClient")
    def test_refinement_saves_a_separate_image_and_provider_metadata(self, client_class):
        original_name = self.image.original_image.name
        original_url = self.image.original_image_url
        original_bytes = self.image.original_image.open("rb").read()
        client = client_class.return_value
        client.submit.return_value = RemoteSpaceJob("remote-job-123", "session-123")
        self.client.force_authenticate(self.artisan)

        response = self.client.post(
            "/api/ai/enhance/",
            {"image_id": self.image.id, "operation": "restore", "desired_increase": 2},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["status"], AIProcessingJob.Status.PROCESSING)
        self.assertFalse(response.data["enhanced_image_url"])
        client.submit.assert_called_once()
        self.assertEqual(client.submit.call_args.kwargs["scale"], 2)
        self.image.refresh_from_db()
        self.assertEqual(self.image.original_image.name, original_name)
        self.assertEqual(self.image.original_image_url, original_url)
        self.assertEqual(self.image.original_image.open("rb").read(), original_bytes)
        self.assertEqual(self.image.processing_status, ProductImage.ProcessingStatus.PROCESSING)
        job = AIProcessingJob.objects.get()
        self.assertEqual(job.provider_name, "huggingface_spaces")
        self.assertEqual(job.model_name, "Real-ESRGAN")
        self.assertEqual(job.provider_job_id, "remote-job-123")
        self.assertNotIn("space_id", response.data.get("input_payload", {}))
        client.get_result.return_value = SpaceImageResult(self.png_bytes(), "image/png", "remote-job-123")

        completed = self.client.get(f"/api/ai/jobs/{job.pk}/")

        self.assertEqual(completed.status_code, status.HTTP_200_OK)
        self.assertEqual(completed.data["status"], AIProcessingJob.Status.SUCCEEDED)
        self.assertTrue(completed.data["result_payload"]["enhanced_image_url"])
        client.get_result.assert_called_once()
        get_result_args = client.get_result.call_args.kwargs
        self.assertEqual(get_result_args["session_hash"], "session-123")
        self.assertEqual(get_result_args["event_id"], "remote-job-123")
        self.assertGreater(get_result_args["timeout_seconds"], 0)
        self.assertLessEqual(get_result_args["timeout_seconds"], 240)
        self.assertEqual(client.close.call_count, 2)
        self.image.refresh_from_db()
        self.assertEqual(self.image.original_image.name, original_name)
        self.assertEqual(self.image.original_image_url, original_url)
        self.assertEqual(self.image.original_image.open("rb").read(), original_bytes)
        self.assertEqual(self.image.processing_status, ProductImage.ProcessingStatus.COMPLETED)
        self.assertTrue(self.image.enhanced_image.name)
        self.assertEqual(self.image.enhanced_image.open("rb").read(), self.png_bytes())
        self.assertNotIn("provider", completed.data["result_payload"])
        self.assertNotIn("space_id", completed.data["input_payload"])

    @patch("ai_services.image_enhancement.HuggingFaceSpaceClient")
    @override_settings(HF_ZERODCE_SPACE="test-owner/test-zero-dce")
    def test_low_light_routes_to_zero_dce_without_upscale(self, client_class):
        client_class.return_value.submit.return_value = RemoteSpaceJob("remote-dark-123", "dark-session")
        self.client.force_authenticate(self.artisan)

        response = self.client.post(
            "/api/ai/enhance/",
            {"image_id": self.image.id, "operation": "low_light"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        client_class.assert_called_once_with("test-owner/test-zero-dce")
        self.assertIsNone(client_class.return_value.submit.call_args.kwargs["scale"])
        self.assertEqual(AIProcessingJob.objects.get().model_name, "Zero-DCE")

    @patch("ai_services.image_enhancement.HuggingFaceSpaceClient")
    def test_provider_rate_limit_fails_job_and_preserves_original(self, client_class):
        from ai_services.providers import AIProviderError

        original_bytes = self.image.original_image.open("rb").read()
        client_class.return_value.submit.side_effect = AIProviderError(
            "provider_rate_limited", "The Hugging Face Space is busy.", 429
        )
        self.client.force_authenticate(self.artisan)

        response = self.client.post("/api/ai/enhance/", {"image_id": self.image.id}, format="json")

        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(AIProcessingJob.objects.get().status, AIProcessingJob.Status.FAILED)
        self.image.refresh_from_db()
        self.assertEqual(self.image.processing_status, ProductImage.ProcessingStatus.FAILED)
        self.assertEqual(self.image.original_image.open("rb").read(), original_bytes)
        self.assertFalse(self.image.enhanced_image.name)

    def test_refinement_hides_another_artisans_image(self):
        self.client.force_authenticate(self.other)
        response = self.client.post("/api/ai/enhance/", {"image_id": self.image.id}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(AIProcessingJob.objects.exists())

    def test_legacy_enhance_image_endpoint_is_removed(self):
        self.client.force_authenticate(self.artisan)
        response = self.client.post("/api/ai/enhance-image/", {"image_id": self.image.id}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_legacy_in_flight_job_is_failed_without_changing_original_or_enhanced_objects(self):
        self.image.processing_status = ProductImage.ProcessingStatus.PROCESSING
        self.image.save(update_fields=["processing_status"])
        original_name = self.image.original_image.name
        original_url = self.image.original_image_url
        job = AIProcessingJob.objects.create(
            requested_by=self.artisan,
            kind=AIProcessingJob.Kind.IMAGE_ENHANCEMENT,
            status=AIProcessingJob.Status.PROCESSING,
            product=self.product,
            product_image=self.image,
            provider_name="legacy",
            provider_job_id="legacy-job-id",
        )
        self.client.force_authenticate(self.artisan)

        response = self.client.get(f"/api/ai/jobs/{job.pk}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], AIProcessingJob.Status.FAILED)
        self.assertEqual(response.data["error_code"], "provider_invalid_response")
        self.image.refresh_from_db()
        self.assertEqual(self.image.original_image.name, original_name)
        self.assertEqual(self.image.original_image_url, original_url)
        self.assertFalse(self.image.enhanced_image.name)
        self.assertEqual(self.image.processing_status, ProductImage.ProcessingStatus.FAILED)
