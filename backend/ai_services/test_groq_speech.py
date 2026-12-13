import struct
from unittest.mock import Mock, patch

import requests
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


def wav_file(*, name="voice.wav", seconds=1, content_type="audio/wav"):
    sample_rate = 8000
    channels = 1
    bits_per_sample = 16
    byte_rate = sample_rate * channels * bits_per_sample // 8
    data_size = seconds * byte_rate
    fmt = struct.pack("<HHIIHH", 1, channels, sample_rate, byte_rate, channels * bits_per_sample // 8, bits_per_sample)
    body = b"WAVE" + b"fmt " + struct.pack("<I", len(fmt)) + fmt + b"data" + struct.pack("<I", data_size)
    header = b"RIFF" + struct.pack("<I", len(body) + data_size) + body + bytes(data_size)
    return SimpleUploadedFile(name, header, content_type=content_type)


def groq_response(payload, status_code=200):
    response = Mock()
    response.status_code = status_code
    response.json.return_value = payload
    return response


@override_settings(
    GROQ_API_KEY="server-only-test-key",
    GROQ_STT_MODEL="whisper-large-v3",
    GROQ_STT_FREE_TIER_CONFIRMED=True,
    MAX_UPLOAD_SIZE=10 * 1024 * 1024,
    REST_FRAMEWORK={"DEFAULT_THROTTLE_RATES": {"speech_transcription": "1000/hour"}},
)
class GroqSpeechAPITests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user(
            "speech-artisan@example.com", "StrongPassphrase!274", role="artisan"
        )
        self.client.force_authenticate(self.artisan)
        throttle = patch("config.throttles.LoggedScopedRateThrottle.allow_request", return_value=True)
        throttle.start()
        self.addCleanup(throttle.stop)

    @patch("ai_services.groq_speech.requests.post")
    def test_legacy_transcription_route_uses_groq_and_preserves_its_response_contract(self, post):
        post.return_value = groq_response({"text": "Handmade clay lamp.", "language": "english"})

        response = self.client.post("/api/ai/transcribe-audio/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            "status": "succeeded",
            "transcript": "Handmade clay lamp.",
            "detected_language": "en",
        })
        post.assert_called_once()
        self.assertEqual(post.call_args.args[0], "https://api.groq.com/openai/v1/audio/transcriptions")

    @patch("ai_services.groq_speech.requests.post")
    def test_english_transcription_is_reused_without_translation(self, post):
        post.return_value = groq_response({"text": "A handwoven cotton basket.", "language": "english"})

        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {
            "success": True,
            "detected_language": "en",
            "original_transcription": "A handwoven cotton basket.",
            "english_transcription": "A handwoven cotton basket.",
            "translated": False,
            "provider": "groq",
        })
        post.assert_called_once()
        self.assertEqual(post.call_args.args[0], "https://api.groq.com/openai/v1/audio/transcriptions")
        self.assertEqual(post.call_args.kwargs["data"], {"model": "whisper-large-v3", "response_format": "verbose_json"})
        self.assertEqual(post.call_args.kwargs["headers"]["Authorization"], "Bearer server-only-test-key")

    @patch("ai_services.groq_speech.requests.post")
    def test_non_english_translation_sends_the_original_audio_again(self, post):
        post.side_effect = [
            groq_response({"text": "கையால் நெய்யப்பட்ட பருத்தி கூடை.", "language": "tamil"}),
            groq_response({"text": "A handwoven cotton basket."}),
        ]

        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["detected_language"], "ta")
        self.assertEqual(response.data["original_transcription"], "கையால் நெய்யப்பட்ட பருத்தி கூடை.")
        self.assertEqual(response.data["english_transcription"], "A handwoven cotton basket.")
        self.assertTrue(response.data["translated"])
        self.assertEqual(post.call_count, 2)
        self.assertEqual(post.call_args_list[0].args[0], "https://api.groq.com/openai/v1/audio/transcriptions")
        self.assertEqual(post.call_args_list[1].args[0], "https://api.groq.com/openai/v1/audio/translations")
        first_audio = post.call_args_list[0].kwargs["files"]["file"][1]
        second_audio = post.call_args_list[1].kwargs["files"]["file"][1]
        self.assertIs(first_audio, second_audio)
        self.assertEqual(post.call_args_list[1].kwargs["data"]["model"], "whisper-large-v3")

    @patch("ai_services.groq_speech.requests.post")
    def test_translation_failure_preserves_original_transcription(self, post):
        post.side_effect = [
            groq_response({"text": "ನನ್ನ ಕೈಯಿಂದ ಮಾಡಿದ ಮಣ್ಣಿನ ದೀಪ.", "language": "kannada"}),
            groq_response({"error": {"code": "rate_limit_exceeded"}}, status_code=429),
        ]

        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertFalse(response.data["success"])
        self.assertEqual(response.data["original_transcription"], "ನನ್ನ ಕೈಯಿಂದ ಮಾಡಿದ ಮಣ್ಣಿನ ದೀಪ.")
        self.assertEqual(response.data["english_transcription"], "")
        self.assertFalse(response.data["translated"])
        self.assertEqual(response.data["error_code"], "translation_failed")
        self.assertEqual(response.data["provider_error_code"], "provider_rate_limited")

    @patch("ai_services.groq_speech.requests.post")
    def test_invalid_api_key_is_not_returned_to_client(self, post):
        post.return_value = groq_response({"error": {"message": "invalid key"}}, status_code=401)

        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error_code"], "provider_authentication_failed")
        self.assertNotIn("server-only-test-key", str(response.data))

    @patch("ai_services.groq_speech.requests.post")
    def test_rate_limit_and_timeout_have_clear_status_codes(self, post):
        post.return_value = groq_response({"error": {"code": "rate_limit_exceeded"}}, status_code=429)
        limited = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")
        self.assertEqual(limited.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(limited.data["error_code"], "provider_rate_limited")

        post.side_effect = requests.Timeout("provider timeout")
        timeout = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")
        self.assertEqual(timeout.status_code, status.HTTP_504_GATEWAY_TIMEOUT)
        self.assertEqual(timeout.data["error_code"], "provider_timeout")

    @patch("ai_services.groq_speech.requests.post", side_effect=requests.ConnectionError("offline"))
    def test_provider_unavailability_is_reported_without_transport_details(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error_code"], "provider_unavailable")
        self.assertNotIn("offline", str(response.data))
        post.assert_called_once()

    @override_settings(GROQ_STT_FREE_TIER_CONFIRMED=False)
    @patch("ai_services.groq_speech.requests.post")
    def test_api_is_not_called_without_free_tier_confirmation(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error_code"], "free_tier_confirmation_required")
        post.assert_not_called()

    @override_settings(GROQ_STT_MODEL="whisper-large-v3-turbo")
    @patch("ai_services.groq_speech.requests.post")
    def test_unsupported_model_is_rejected_before_provider_request(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error_code"], "unsupported_model_configuration")
        post.assert_not_called()

    @patch("ai_services.groq_speech.requests.post")
    def test_empty_unsupported_and_malformed_uploads_are_rejected(self, post):
        empty = SimpleUploadedFile("empty.wav", b"", content_type="audio/wav")
        unsupported = SimpleUploadedFile("notes.txt", b"not audio", content_type="text/plain")
        malformed = SimpleUploadedFile("broken.wav", b"not-a-wav-file", content_type="audio/wav")

        for upload in (empty, unsupported, malformed):
            with self.subTest(filename=upload.name):
                response = self.client.post("/api/ai/transcribe/", {"audio": upload}, format="multipart")
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        post.assert_not_called()

    @patch("ai_services.groq_speech.requests.post")
    def test_missing_audio_is_rejected(self, post):
        response = self.client.post("/api/ai/transcribe/", {}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("audio", response.data)
        post.assert_not_called()

    @override_settings(MAX_UPLOAD_SIZE=128)
    @patch("ai_services.groq_speech.requests.post")
    def test_oversized_audio_is_rejected(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file(seconds=1)}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("upload limit", str(response.data["audio"][0]).lower())
        post.assert_not_called()

    @patch("ai_services.groq_speech.requests.post")
    def test_wav_longer_than_ninety_seconds_is_rejected(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file(seconds=91)}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("90 seconds", str(response.data["audio"][0]))
        post.assert_not_called()

    @override_settings(
        GROQ_API_KEY="",
        GROQ_STT_FREE_TIER_CONFIRMED=True,
    )
    @patch("ai_services.groq_speech.requests.post")
    def test_missing_server_key_is_reported_without_request(self, post):
        response = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["error_code"], "integration_not_configured")
        post.assert_not_called()

    @patch("ai_services.groq_speech.requests.post")
    def test_unauthenticated_and_non_artisan_requests_are_rejected(self, post):
        self.client.force_authenticate(user=None)
        unauthenticated = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")
        self.assertEqual(unauthenticated.status_code, status.HTTP_401_UNAUTHORIZED)

        customer = User.objects.create_user("speech-customer@example.com", "StrongPassphrase!274", role="customer")
        self.client.force_authenticate(customer)
        forbidden = self.client.post("/api/ai/transcribe/", {"audio": wav_file()}, format="multipart")
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)
        post.assert_not_called()

    def test_supported_indian_language_names_are_normalized(self):
        from ai_services.groq_speech import normalize_language

        for spoken_name, code in {
            "Tamil": "ta",
            "Kannada": "kn",
            "Hindi": "hi",
            "Telugu": "te",
            "Malayalam": "ml",
        }.items():
            with self.subTest(language=spoken_name):
                self.assertEqual(normalize_language(spoken_name), code)
