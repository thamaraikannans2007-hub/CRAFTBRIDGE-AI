from abc import ABC, abstractmethod

import requests
from django.conf import settings


class AIProviderError(Exception):
    def __init__(self, code: str, message: str, http_status: int = 502):
        super().__init__(message)
        self.code = code
        self.message = message
        self.http_status = http_status


class AIProvider(ABC):
    """Interface implemented by the configured, server-side AI provider."""

    @abstractmethod
    def generate_description(self, *, product: dict, language: str, tone: str) -> dict:
        raise NotImplementedError

    @abstractmethod
    def translate_to_english(self, *, text: str, source_language: str) -> dict:
        raise NotImplementedError

    @abstractmethod
    def generate_product_listing(self, *, english_transcription: str) -> dict:
        raise NotImplementedError


class HTTPAIProvider(AIProvider):
    """Small HTTP adapter; provider secrets remain server-side."""

    def _post(self, endpoint: str, payload: dict) -> dict:
        if not settings.AI_PROVIDER_URL or not settings.AI_PROVIDER_API_KEY:
            raise AIProviderError("integration_not_configured", "The AI provider is not configured.", 503)
        try:
            response = requests.post(
                f"{settings.AI_PROVIDER_URL}/{endpoint}/",
                headers={"Authorization": f"Bearer {settings.AI_PROVIDER_API_KEY}", "Content-Type": "application/json"},
                json=payload,
                timeout=120,
            )
            response.raise_for_status()
            body = response.json()
        except requests.Timeout as error:
            raise AIProviderError("provider_timeout", "The AI provider did not respond in time.", 504) from error
        except requests.RequestException as error:
            raise AIProviderError("provider_unavailable", "The AI provider could not process this request.", 502) from error
        except ValueError as error:
            raise AIProviderError("provider_invalid_response", "The AI provider returned an invalid response.", 502) from error
        if not isinstance(body, dict):
            raise AIProviderError("provider_invalid_response", "The AI provider returned an invalid response.", 502)
        return body

    def generate_description(self, *, product: dict, language: str, tone: str) -> dict:
        return self._post("description-generation", {"product": product, "language": language, "tone": tone})

    def translate_to_english(self, *, text: str, source_language: str) -> dict:
        return self._post("translate-to-english", {
            "text": text,
            "source_language": source_language,
            "target_language": "English",
            "instructions": (
                "Translate faithfully. Preserve product names, materials, colours, dimensions, craft techniques, "
                "and every artisan-provided detail. Do not infer, add, or omit product facts."
            ),
        })

    def generate_product_listing(self, *, english_transcription: str) -> dict:
        return self._post("product-listing-generation", {
            "english_transcription": english_transcription,
            "output_language": "English",
            "required_fields": ["title", "description", "category", "tags", "keywords"],
            "instructions": (
                "Return a JSON object with title (string), description (string), category (string), tags (array of strings), "
                "and keywords (array of strings). Use only facts stated in the transcription. Do not invent materials, "
                "colours, dimensions, origin, certifications, care instructions, or other claims. If a detail is missing, "
                "leave it out. A category may classify the stated product type but must not add product claims."
            ),
        })
