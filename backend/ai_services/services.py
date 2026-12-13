import logging

from django.utils import timezone

from artisans.models import ArtisanProfile
from products.models import ProductImage
from .models import AIProcessingJob
from .providers import AIProviderError, HTTPAIProvider

logger = logging.getLogger(__name__)


class AIProcessingService:
    def __init__(self, provider=None):
        self.provider = provider or HTTPAIProvider()

    def _failed(self, job, error: AIProviderError):
        job.status = AIProcessingJob.Status.FAILED
        job.error_code = error.code
        job.error_message = error.message
        job.finished_at = timezone.now()
        job.save(update_fields=["status", "error_code", "error_message", "finished_at", "updated_at"])
        if job.product_image_id:
            ProductImage.objects.filter(pk=job.product_image_id).update(
                processing_status=ProductImage.ProcessingStatus.FAILED
            )
        return job

    def generate_description(self, *, user, product, language: str, tone: str):
        product_context = {
            "title": product.title,
            "description": product.description,
            "category": product.category.name if product.category else "",
            "artisan": product.owner.get_full_name(),
        }
        try:
            product_context["artisan_craft"] = product.owner.artisan_profile.craft
        except ArtisanProfile.DoesNotExist:
            product_context["artisan_craft"] = ""
        job = AIProcessingJob.objects.create(
            requested_by=user, kind=AIProcessingJob.Kind.DESCRIPTION_GENERATION,
            product=product,
            input_payload={"product_id": product.id, "language": language, "tone": tone},
        )
        try:
            response = self.provider.generate_description(product=product_context, language=language, tone=tone)
            description = response.get("description")
            if not isinstance(description, str) or not description.strip():
                raise AIProviderError("provider_invalid_response", "The AI provider returned no product description.")
            if len(description) > 20000:
                raise AIProviderError("provider_invalid_response", "The AI provider returned an excessively long description.")
            job.result_payload = {"description": description.strip()}
            job.status = AIProcessingJob.Status.SUCCEEDED
        except AIProviderError as error:
            return self._failed(job, error)
        except Exception:
            logger.exception("Unexpected description generation failure for AI job %s", job.pk)
            return self._failed(job, AIProviderError("processing_failed", "The description request could not be processed."))
        job.finished_at = timezone.now()
        job.save(update_fields=["status", "result_payload", "finished_at", "updated_at"])
        return job
