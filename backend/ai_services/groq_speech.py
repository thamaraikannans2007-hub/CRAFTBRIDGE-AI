"""Groq Whisper Large V3 adapter for voice product transcription and translation."""

from pathlib import Path

import requests
from django.conf import settings

from .providers import AIProviderError


GROQ_AUDIO_TRANSCRIPTIONS_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
GROQ_AUDIO_TRANSLATIONS_URL = "https://api.groq.com/openai/v1/audio/translations"
GROQ_SUPPORTED_MODEL = "whisper-large-v3"
REQUEST_TIMEOUT = (10, 90)
CANONICAL_AUDIO_TYPES = {
    ".aac": "audio/aac",
    ".flac": "audio/flac",
    ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg",
    ".mp4": "audio/mp4",
    ".mpga": "audio/mpga",
    ".mpeg": "audio/mpeg",
    ".oga": "audio/ogg",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".webm": "audio/webm",
}

LANGUAGE_CODES = {
    "english": "en",
    "tamil": "ta",
    "kannada": "kn",
    "hindi": "hi",
    "telugu": "te",
    "malayalam": "ml",
    "bengali": "bn",
    "marathi": "mr",
    "urdu": "ur",
    "punjabi": "pa",
    "gujarati": "gu",
    "odia": "or",
    "assamese": "as",
    "spanish": "es",
    "french": "fr",
    "german": "de",
    "italian": "it",
    "portuguese": "pt",
    "arabic": "ar",
    "chinese": "zh",
    "japanese": "ja",
    "korean": "ko",
    "russian": "ru",
}


class SpeechTranslationError(AIProviderError):
    """Translation failed after transcription; preserve the successful transcript."""

    def __init__(self, *, original_transcription: str, detected_language: str | None, cause: AIProviderError):
        super().__init__(
            "translation_failed",
            "Speech was transcribed, but Groq could not translate it. Your original transcription is preserved; retry or enter the English text manually.",
            cause.http_status,
        )
        self.original_transcription = original_transcription
        self.detected_language = detected_language
        self.provider_error_code = cause.code


def normalize_language(value) -> str | None:
    if not isinstance(value, str) or not value.strip():
        return None
    normalized = value.strip().lower().replace("_", "-")
    if normalized in LANGUAGE_CODES:
        return LANGUAGE_CODES[normalized]
    if len(normalized) == 2 or (len(normalized) == 3 and normalized.isalpha()):
        return normalized
    return normalized


class GroqSpeechService:
    def __init__(self, *, session=requests):
        self.api_key = getattr(settings, "GROQ_API_KEY", "").strip()
        self.model = getattr(settings, "GROQ_STT_MODEL", GROQ_SUPPORTED_MODEL).strip()
        self.session = session

    def _validate_configuration(self):
        if not getattr(settings, "GROQ_STT_FREE_TIER_CONFIRMED", False):
            raise AIProviderError(
                "free_tier_confirmation_required",
                "Groq transcription is disabled until the Groq account is confirmed to be on its free tier with billing disabled. Select Browser Speech or ask the administrator to verify the Groq account settings.",
                503,
            )
        if not self.api_key:
            raise AIProviderError(
                "integration_not_configured",
                "Groq speech recognition is not configured. Add GROQ_API_KEY to the Django environment.",
                503,
            )
        if self.model != GROQ_SUPPORTED_MODEL:
            raise AIProviderError(
                "unsupported_model_configuration",
                "GROQ_STT_MODEL must be whisper-large-v3 because this module uses its transcription and audio translation endpoints.",
                503,
            )

    @staticmethod
    def _rewind(audio_file):
        try:
            audio_file.seek(0)
        except (AttributeError, OSError):
            raise AIProviderError("audio_read_failed", "The uploaded audio could not be read.", 400) from None

    @staticmethod
    def _error_from_response(response) -> AIProviderError:
        if response.status_code in {401, 403}:
            return AIProviderError(
                "provider_authentication_failed",
                "Groq rejected the server API key. Verify the key in the Django environment; it was not sent to the browser.",
                503,
            )
        if response.status_code == 429:
            return AIProviderError(
                "provider_rate_limited",
                "Groq's free-tier speech limit is currently exhausted. Wait for the limit to reset or use Browser Speech; no paid provider will be selected.",
                429,
            )
        if response.status_code == 400:
            return AIProviderError(
                "invalid_audio",
                "Groq rejected the audio content. Try a supported, playable audio file and record no more than 90 seconds.",
                400,
            )
        if response.status_code == 402:
            return AIProviderError(
                "free_tier_unavailable",
                "Groq reports that this request requires paid usage. The request was stopped; do not enable billing or add credits. Use Browser Speech instead.",
                429,
            )
        try:
            error_body = response.json()
            provider_error = error_body.get("error", {}) if isinstance(error_body, dict) else {}
            provider_code = str(provider_error.get("code", "")).lower() if isinstance(provider_error, dict) else ""
        except (ValueError, AttributeError):
            provider_code = ""
        if provider_code in {"insufficient_quota", "billing_not_active", "payment_required"}:
            return AIProviderError(
                "free_tier_unavailable",
                "Groq reports that no free-tier speech usage is available. The request was stopped; do not enable billing or add credits. Use Browser Speech instead.",
                429,
            )
        if response.status_code >= 500:
            return AIProviderError("provider_unavailable", "Groq speech recognition is temporarily unavailable.", 503)
        if response.status_code >= 400:
            return AIProviderError("provider_request_failed", "Groq could not process this audio. Check its format and try again.", 502)
        return AIProviderError("provider_invalid_response", "Groq returned an invalid speech response.", 502)

    def _request(self, *, endpoint: str, audio_file, response_format: str):
        self._validate_configuration()
        self._rewind(audio_file)
        filename = Path(getattr(audio_file, "name", "recording.webm")).name or "recording.webm"
        content_type = (getattr(audio_file, "content_type", "") or "application/octet-stream").split(";", 1)[0].strip().lower()
        if content_type in {"application/octet-stream", "binary/octet-stream"}:
            content_type = CANONICAL_AUDIO_TYPES.get(Path(filename).suffix.lower(), "application/octet-stream")
        try:
            response = self.session.post(
                endpoint,
                headers={"Authorization": f"Bearer {self.api_key}"},
                data={"model": self.model, "response_format": response_format},
                files={"file": (filename, audio_file, content_type)},
                timeout=REQUEST_TIMEOUT,
            )
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "Groq did not finish processing the audio in time. Try again.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "Could not connect to Groq speech recognition. Try again later.", 503) from error

        if response.status_code >= 400:
            raise self._error_from_response(response)
        try:
            result = response.json()
        except ValueError as error:
            raise AIProviderError("provider_invalid_response", "Groq returned an unreadable speech response.", 502) from error
        if not isinstance(result, dict):
            raise AIProviderError("provider_invalid_response", "Groq returned an invalid speech response.", 502)
        text = result.get("text")
        if not isinstance(text, str) or not text.strip() or len(text) > 16_000:
            raise AIProviderError("provider_invalid_response", "Groq returned no usable transcription.", 502)
        return result

    def transcribe_original(self, audio_file) -> dict:
        result = self._request(
            endpoint=GROQ_AUDIO_TRANSCRIPTIONS_URL,
            audio_file=audio_file,
            response_format="verbose_json",
        )
        original = result["text"].strip()
        language = normalize_language(result.get("language"))
        return {"original_transcription": original, "detected_language": language}

    def transcribe(self, audio_file) -> dict:
        original_result = self.transcribe_original(audio_file)
        original = original_result["original_transcription"]
        language = original_result["detected_language"]
        is_english = language == "en"
        if is_english:
            return {
                "success": True,
                "detected_language": "en",
                "original_transcription": original,
                "english_transcription": original,
                "translated": False,
                "provider": "groq",
            }

        try:
            translated = self._request(
                endpoint=GROQ_AUDIO_TRANSLATIONS_URL,
                audio_file=audio_file,
                response_format="json",
            )
        except AIProviderError as error:
            raise SpeechTranslationError(
                original_transcription=original,
                detected_language=language,
                cause=error,
            ) from error

        return {
            "success": True,
            "detected_language": language,
            "original_transcription": original,
            "english_transcription": translated["text"].strip(),
            "translated": True,
            "provider": "groq",
        }
