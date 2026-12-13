from datetime import timedelta
from pathlib import Path
from tempfile import gettempdir
from unittest.mock import patch

from django.test import override_settings
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from products.models import Product, ProductImage
from products.tests import image_upload
from .demo_access import get_demo_configuration, public_demo_status
from .models import AIProcessingJob, AIUsageEvent, AIUsageLimit, DemoAccessAuditLog
from .test_groq_speech import wav_file


@override_settings(
    MEDIA_ROOT=Path(gettempdir()) / "craftbridge-demo-access-test-media",
    SUPABASE_URL="",
    SUPABASE_SERVICE_ROLE_KEY="",
    SUPABASE_BUCKET="",
    GROQ_STT_FREE_TIER_CONFIRMED=True,
    GROQ_API_KEY="test-provider-key",
    GROQ_MODEL="test-model",
    HF_REALESRGAN_SPACE="test/real-esrgan",
    HF_ZERODCE_SPACE="test/zero-dce",
    DEMO_MODE_ENABLED=True,
    DEMO_AI_ENABLED=True,
    DEMO_ACCESS_START_AT="",
    DEMO_ACCESS_EXPIRES_AT="",
    REST_FRAMEWORK={
        "DEFAULT_THROTTLE_CLASSES": [],
        "DEFAULT_THROTTLE_RATES": {
            "image_enhancement": "1000/hour",
            "speech_transcription": "1000/hour",
            "description_generation": "1000/hour",
            "price_estimation": "1000/hour",
            "translation": "1000/hour",
            "listing_generation": "1000/hour",
        },
    },
)
class DemoAccessAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("demo-artisan@example.com", "StrongPassphrase!274", role="artisan")
        self.other_artisan = User.objects.create_user("demo-other@example.com", "StrongPassphrase!274", role="artisan")
        self.admin = User.objects.create_superuser("demo-admin@example.com", "StrongPassphrase!274")
        self.product = Product.objects.create(
            owner=self.artisan, title="Test pottery", description="A hand formed pot", price="1000",
        )
        self.image = ProductImage(product=self.product, image_type=ProductImage.ImageType.PNG)
        self.image.original_image.save("source.png", image_upload(), save=False)
        self.image.original_image_url = self.image.original_image.url
        self.image.save()

    def authenticate(self, user=None):
        self.client.force_authenticate(user or self.artisan)

    @staticmethod
    def price_payload():
        return {
            "category": "Home Decor", "material": "Clay", "material_cost": 100,
            "labour_cost": 150, "additional_expenses": 20, "production_hours": 3,
            "complexity": "medium", "profit_margin": 30,
        }

    def test_first_request_persists_a_seven_day_window_and_reads_do_not_reset_it(self):
        self.authenticate()
        response = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        config = get_demo_configuration()
        first_start = config.starts_at
        first_expiry = config.expires_at
        self.assertEqual(first_expiry - first_start, timedelta(days=7))

        with override_settings(DEMO_ACCESS_START_AT="2030-01-01T00:00:00Z", DEMO_ACCESS_EXPIRES_AT="2030-01-08T00:00:00Z"):
            self.assertEqual(public_demo_status()["expires_at"], first_expiry)
            self.assertEqual(get_demo_configuration().starts_at, first_start)

    @override_settings(DEMO_ACCESS_START_AT="2030-01-01T00:00:00Z", DEMO_ACCESS_EXPIRES_AT="2030-01-08T00:00:00Z")
    def test_ai_requests_before_configured_start_are_rejected(self):
        with patch("ai_services.demo_access.timezone.now", return_value=timezone.now()):
            self.authenticate()
            response = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response.data["code"], "DEMO_ACCESS_NOT_STARTED")
        self.assertEqual(AIUsageEvent.objects.get().status, AIUsageEvent.Status.REJECTED)
        self.assertEqual(get_demo_configuration().expires_at - get_demo_configuration().starts_at, timedelta(days=7))

    def test_expiration_blocks_all_four_modules_before_any_provider_call(self):
        config = get_demo_configuration(initialize=True)
        config.expires_at = timezone.now() - timedelta(seconds=1)
        config.starts_at = config.expires_at - timedelta(days=7)
        config.save(update_fields=["starts_at", "expires_at"])
        self.authenticate()
        with (
            patch("ai_services.views.GroqSpeechService.transcribe") as transcribe,
            patch("ai_services.views.GroqProductDescriptionService.generate") as description,
            patch("ai_services.views.HostedImageEnhancementService.start") as enhance,
        ):
            responses = [
                self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json"),
                self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart"),
                self.client.post("/api/ai/generate-description/", {"transcription": "Handmade clay pot"}, format="json"),
                self.client.post("/api/ai/enhance/", {"image_id": self.image.pk}, format="json"),
            ]
        for response in responses:
            self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
            self.assertEqual(response.data["code"], "DEMO_ACCESS_EXPIRED")
        transcribe.assert_not_called()
        description.assert_not_called()
        enhance.assert_not_called()
        self.assertEqual(AIUsageEvent.objects.count(), 4)
        self.assertEqual(AIUsageEvent.objects.filter(status=AIUsageEvent.Status.REJECTED).count(), 4)

    @patch("ai_services.views.HostedImageEnhancementService.start")
    @patch("ai_services.views.GroqProductDescriptionService.generate")
    @patch("ai_services.views.GroqSpeechService.transcribe")
    def test_four_modules_accept_requests_during_valid_demo_access(self, transcribe, description, enhance):
        transcribe.return_value = {
            "success": True,
            "detected_language": "en",
            "original_transcription": "Handmade clay pot",
            "english_transcription": "Handmade clay pot",
            "translated": False,
            "provider": "groq",
        }
        description.return_value = {
            "title": "Handmade clay pot", "description": "A handmade clay pot.",
            "category": "Home Decor", "tags": ["clay"], "keywords": ["pottery"],
        }
        enhance.return_value = AIProcessingJob.objects.create(
            requested_by=self.artisan,
            kind=AIProcessingJob.Kind.IMAGE_ENHANCEMENT,
            status=AIProcessingJob.Status.PROCESSING,
            product=self.product,
            product_image=self.image,
            provider_name="huggingface_spaces",
        )
        self.authenticate()
        responses = [
            self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json"),
            self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart"),
            self.client.post("/api/ai/generate-description/", {"transcription": "Handmade clay pot"}, format="json"),
            self.client.post("/api/ai/enhance/", {"image_id": self.image.pk}, format="json"),
        ]
        self.assertEqual([response.status_code for response in responses], [200, 200, 200, 202])
        self.assertEqual(AIUsageEvent.objects.count(), 4)
        transcribe.assert_called_once()
        description.assert_called_once()
        enhance.assert_called_once()

    def test_manual_administrator_shutdown_is_enforced_and_audited(self):
        self.client.force_authenticate(self.admin)
        response = self.client.patch("/api/ai/demo/admin/", {"enabled": False, "ai_enabled": False}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK, {"response": response.data, "settings_start": __import__("django.conf").conf.settings.DEMO_ACCESS_START_AT, "settings_expiry": __import__("django.conf").conf.settings.DEMO_ACCESS_EXPIRES_AT, "config": get_demo_configuration().__dict__ if get_demo_configuration() else None})
        self.assertFalse(response.data["demo"]["enabled"])
        self.assertTrue(DemoAccessAuditLog.objects.filter(actor=self.admin).exists())

        self.authenticate(self.artisan)
        denied = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(denied.data["code"], "DEMO_ACCESS_DISABLED")

    def test_user_and_ip_limits_are_enforced_before_second_request(self):
        limit, _ = AIUsageLimit.objects.get_or_create(
            module=AIUsageLimit.Module.PRICE_ESTIMATION,
            defaults={"per_user_per_hour": 1, "per_ip_per_hour": 10, "max_concurrent": 10},
        )
        limit.per_user_per_hour = 1
        limit.per_ip_per_hour = 10
        limit.save()
        self.authenticate()
        first = self.client.post(
            "/api/ai/estimate-price/", self.price_payload(), format="json",
            HTTP_IDEMPOTENCY_KEY="estimate-one",
        )
        second = self.client.post(
            "/api/ai/estimate-price/", self.price_payload(), format="json",
            HTTP_IDEMPOTENCY_KEY="estimate-two",
        )
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(second.data["code"], "AI_USER_LIMIT_REACHED")

    def test_per_ip_limit_is_shared_across_accounts(self):
        limit, _ = AIUsageLimit.objects.get_or_create(
            module=AIUsageLimit.Module.PRICE_ESTIMATION,
            defaults={"per_user_per_hour": 10, "per_ip_per_hour": 1, "max_concurrent": 10},
        )
        limit.per_user_per_hour = 10
        limit.per_ip_per_hour = 1
        limit.save()
        self.authenticate(self.artisan)
        first = self.client.post(
            "/api/ai/estimate-price/", self.price_payload(), format="json",
            REMOTE_ADDR="198.51.100.12", HTTP_IDEMPOTENCY_KEY="ip-user-one",
        )
        self.client.force_authenticate(self.other_artisan)
        second = self.client.post(
            "/api/ai/estimate-price/", self.price_payload(), format="json",
            REMOTE_ADDR="198.51.100.12", HTTP_IDEMPOTENCY_KEY="ip-user-two",
        )
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(second.data["code"], "AI_IP_LIMIT_REACHED")

    def test_global_and_concurrency_limits_reject_new_provider_work(self):
        config = get_demo_configuration(initialize=True)
        config.global_requests_per_hour = 1
        config.save(update_fields=["global_requests_per_hour"])
        self.authenticate()
        first = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.client.force_authenticate(self.other_artisan)
        global_limited = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(global_limited.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(global_limited.data["code"], "AI_GLOBAL_LIMIT_REACHED")

        config.global_requests_per_hour = 10
        config.global_max_concurrent = 1
        config.save(update_fields=["global_requests_per_hour", "global_max_concurrent"])
        AIUsageEvent.objects.create(
            user=self.artisan,
            module=AIUsageLimit.Module.SPEECH_TO_TEXT,
            provider="groq",
            status=AIUsageEvent.Status.PROCESSING,
        )
        concurrent_limited = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json")
        self.assertEqual(concurrent_limited.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(concurrent_limited.data["code"], "AI_CONCURRENCY_LIMIT_REACHED")

    def test_repeated_idempotency_key_is_rejected(self):
        self.authenticate()
        headers = {"HTTP_IDEMPOTENCY_KEY": "same-action-key"}
        first = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json", **headers)
        duplicate = self.client.post("/api/ai/estimate-price/", self.price_payload(), format="json", **headers)
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(duplicate.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(duplicate.data["code"], "AI_DUPLICATE_REQUEST")
        self.assertEqual(AIUsageEvent.objects.count(), 2)
        self.assertEqual(AIUsageEvent.objects.filter(status=AIUsageEvent.Status.REJECTED).count(), 1)

    def test_admin_controls_are_superuser_only_and_admin_override_guards_dates(self):
        self.authenticate(self.other_artisan)
        response = self.client.get("/api/ai/demo/admin/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(self.admin)
        restricted = self.client.patch(
            "/api/ai/demo/admin/",
            {"starts_at": "2030-01-01T00:00:00Z", "expires_at": "2030-01-08T00:00:00Z"},
            format="json",
        )
        self.assertEqual(restricted.status_code, status.HTTP_403_FORBIDDEN)

    def test_successful_estimate_logs_metadata_without_product_text_or_secrets(self):
        self.authenticate()
        response = self.client.post(
            "/api/ai/estimate-price/", self.price_payload(), format="json",
            HTTP_IDEMPOTENCY_KEY="safe-log-test",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK, {"response": response.data, "settings_start": __import__("django.conf").conf.settings.DEMO_ACCESS_START_AT, "settings_expiry": __import__("django.conf").conf.settings.DEMO_ACCESS_EXPIRES_AT, "config": get_demo_configuration().__dict__ if get_demo_configuration() else None})
        event = AIUsageEvent.objects.get()
        self.assertEqual(event.module, AIUsageLimit.Module.PRICE_ESTIMATION)
        self.assertEqual(event.provider, "cost_based")
        self.assertEqual(event.status, AIUsageEvent.Status.SUCCEEDED)
        self.assertIsNotNone(event.processing_duration_ms)
        self.assertTrue(event.request_key_hash)
        self.assertNotIn("Clay", str(event.__dict__))
        self.assertNotIn("test-provider-key", str(event.__dict__))


