import logging

from .providers import AIProviderError, HTTPAIProvider

logger = logging.getLogger(__name__)
MAX_TRANSCRIPTION_LENGTH = 16_000


def _bounded_text(value, *, max_length: int, error_message: str) -> str:
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > max_length:
        raise AIProviderError("provider_invalid_response", error_message)
    return value.strip()


def _string_list(value, *, field_name: str) -> list[str]:
    if not isinstance(value, list) or len(value) > 30:
        raise AIProviderError("provider_invalid_response", f"The AI provider returned invalid {field_name}.")
    cleaned = []
    for item in value:
        if not isinstance(item, str) or not item.strip() or len(item.strip()) > 80:
            raise AIProviderError("provider_invalid_response", f"The AI provider returned invalid {field_name}.")
        cleaned.append(item.strip())
    return cleaned


def is_english(language: str | None) -> bool:
    normalized = (language or "").strip().lower().replace("_", "-")
    return normalized == "english" or normalized.startswith("en-") or normalized == "en"


class VoiceListingService:
    """Runs voice transcription and listing generation through the configured provider."""

    def __init__(self, provider=None):
        self.provider = provider or HTTPAIProvider()

    def translate(self, *, text: str, source_language: str = "") -> dict:
        if is_english(source_language):
            return {"english_text": text.strip(), "translated": False}
        response = self.provider.translate_to_english(text=text, source_language=source_language)
        english_text = response.get("english_text", response.get("translated_text"))
        return {
            "english_text": _bounded_text(
                english_text,
                max_length=MAX_TRANSCRIPTION_LENGTH,
                error_message="The translation service returned no usable English translation.",
            ),
            "translated": True,
        }

    def generate_listing(self, *, english_transcription: str) -> dict:
        response = self.provider.generate_product_listing(english_transcription=english_transcription)
        return {
            "title": _bounded_text(response.get("title"), max_length=160, error_message="The AI provider returned no usable product title."),
            "description": _bounded_text(response.get("description"), max_length=20_000, error_message="The AI provider returned no usable product description."),
            "category": _bounded_text(response.get("category"), max_length=120, error_message="The AI provider returned no usable product category."),
            "tags": _string_list(response.get("tags"), field_name="product tags"),
            "keywords": _string_list(response.get("keywords"), field_name="product keywords"),
        }
