"""Routes product images to the verified Hugging Face Spaces and stores results."""

from __future__ import annotations

from datetime import timedelta
from io import BytesIO

from PIL import Image, ImageStat, UnidentifiedImageError
from django.conf import settings
from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from products.models import ProductImage
from products.storage import StorageUploadError

from .huggingface_spaces import HuggingFaceSpaceClient
from .models import AIProcessingJob
from .providers import AIProviderError


AUTO_LOW_LIGHT_MEAN_THRESHOLD = 55
MAX_IMAGE_PIXELS = 40_000_000
MAX_ENHANCED_IMAGE_BYTES = 50 * 1024 * 1024
STALE_JOB_AGE = timedelta(minutes=4)

IMAGE_FORMATS = {
    "JPEG": ("jpg", "image/jpeg"),
    "PNG": ("png", "image/png"),
    "WEBP": ("webp", "image/webp"),
}


class HostedImageEnhancementService:
    """A provider-neutral service backed only by the two configured HF Spaces."""

    def start(self, *, user, image: ProductImage, operation: str = "auto", desired_increase: int = 2):
        if operation not in {"auto", "restore", "upscale", "low_light"}:
            raise AIProviderError("invalid_operation", "Choose auto, restore, upscale, or low-light enhancement.", 400)
        if desired_increase not in {2, 4}:
            raise AIProviderError("invalid_scale", "Choose a 2x or 4x refinement scale.", 400)

        original_bytes, original_format, width, height = self._read_original(image)
        routed_operation = operation
        if operation == "auto":
            routed_operation = "low_light" if self._mean_brightness(original_bytes) < AUTO_LOW_LIGHT_MEAN_THRESHOLD else "restore"

        if routed_operation == "low_light":
            space_id = settings.HF_ZERODCE_SPACE
            model_name = "Zero-DCE"
            scale = None
        else:
            space_id = settings.HF_REALESRGAN_SPACE
            model_name = "Real-ESRGAN"
            scale = desired_increase
            if width * height * scale * scale > MAX_IMAGE_PIXELS:
                raise AIProviderError(
                    "image_dimensions_unsupported",
                    f"This image is too large for {scale}x refinement. Choose a lower scale or a smaller image.",
                    400,
                )

        locked_image, job = self._start_job(
            user=user,
            image=image,
            model_name=model_name,
            requested_operation=operation,
            routed_operation=routed_operation,
            desired_increase=desired_increase,
        )
        client = None
        try:
            client = HuggingFaceSpaceClient(space_id)
            try:
                remote_job = client.submit(
                    image_bytes=original_bytes,
                    filename=f"craftbridge-image.{IMAGE_FORMATS[original_format][0]}",
                    content_type=IMAGE_FORMATS[original_format][1],
                    scale=scale,
                )
            finally:
                if client:
                    client.close()
            job.provider_job_id = remote_job.event_id
            job.input_payload = {
                **job.input_payload,
                "space_id": space_id,
                "session_hash": remote_job.session_hash,
            }
            job.save(update_fields=["provider_job_id", "input_payload", "updated_at"])
            return job
        except AIProviderError as error:
            self._fail_job(locked_image, job, error)
            raise
        except Exception as error:
            provider_error = AIProviderError(
                "provider_failed", "The image refinement job could not be started. Keep the original and try again.", 502
            )
            self._fail_job(locked_image, job, provider_error)
            raise provider_error from error

    def refresh_job(self, job: AIProcessingJob) -> AIProcessingJob:
        """Poll the remote Gradio job and persist its completed image."""
        if job.status != AIProcessingJob.Status.PROCESSING or job.kind != AIProcessingJob.Kind.IMAGE_ENHANCEMENT:
            return job
        if timezone.now() - job.created_at >= STALE_JOB_AGE:
            self._fail_job(
                job.product_image,
                job,
                AIProviderError("provider_timeout", "Image refinement timed out. Retry the operation.", 504),
            )
            return job

        payload = job.input_payload or {}
        space_id = payload.get("space_id")
        session_hash = payload.get("session_hash")
        if not job.provider_job_id or not space_id or not session_hash or not job.product_image_id:
            self._fail_job(
                job.product_image,
                job,
                AIProviderError("provider_invalid_response", "The image refinement job is missing its remote status details.", 502),
            )
            return job

        client = HuggingFaceSpaceClient(space_id)
        remaining_seconds = max(1, int((STALE_JOB_AGE - (timezone.now() - job.created_at)).total_seconds()))
        try:
            try:
                result = client.get_result(
                    session_hash=session_hash,
                    event_id=job.provider_job_id,
                    timeout_seconds=remaining_seconds,
                )
            finally:
                client.close()
            self._complete_job(job, result)
        except AIProviderError as error:
            if error.code != "provider_timeout":
                self._fail_job(job.product_image, job, error)
        except StorageUploadError:
            self._fail_job(
                job.product_image,
                job,
                AIProviderError("storage_unavailable", "The refined image could not be saved to image storage.", 503),
            )
        except Exception:
            self._fail_job(
                job.product_image,
                job,
                AIProviderError("provider_failed", "The image could not be refined. Keep the original and try again.", 502),
            )
        return job

    def _complete_job(self, job: AIProcessingJob, result) -> None:
        output_info = self._validate_result(result.content)
        if len(result.content) > MAX_ENHANCED_IMAGE_BYTES:
            raise AIProviderError("provider_output_too_large", "The refined image exceeds the supported output size.", 502)

        image = job.product_image
        image.refresh_from_db()
        payload = job.input_payload or {}
        processing_time = round((timezone.now() - job.created_at).total_seconds(), 3)
        image_urls = self._save_enhanced_image(
            image,
            content=result.content,
            output_info=output_info,
            provider_content_type=result.content_type,
            processing_time=processing_time,
            model_name=job.model_name,
            operation=payload.get("operation", "auto"),
            routed_operation=payload.get("routed_operation", "restore"),
            desired_increase=None if payload.get("routed_operation") == "low_light" else payload.get("desired_increase", 2),
        )

        job.status = AIProcessingJob.Status.SUCCEEDED
        job.result_payload = {
            "status": "succeeded",
            "provider": "huggingface_spaces",
            "model": job.model_name,
            "operation": payload.get("operation", "auto"),
            "routed_operation": payload.get("routed_operation", "restore"),
            "processing_time": processing_time,
            "original_image_url": image.original_image_url,
            "enhanced_image_url": image_urls["enhanced_image_url"],
            "width": output_info["width"],
            "height": output_info["height"],
            "format": output_info["format"],
        }
        job.finished_at = timezone.now()
        job.save(update_fields=["status", "result_payload", "finished_at", "updated_at"])

        old_enhanced_name = image_urls["previous_enhanced_name"]
        if old_enhanced_name and old_enhanced_name != image.enhanced_image.name:
            try:
                image.enhanced_image.storage.delete(old_enhanced_name)
            except (StorageUploadError, OSError):
                pass

    @staticmethod
    def _read_original(image: ProductImage) -> tuple[bytes, str, int, int]:
        try:
            with image.original_image.open("rb") as original_file:
                content = original_file.read(settings.MAX_UPLOAD_SIZE + 1)
        except (StorageUploadError, OSError) as error:
            raise AIProviderError("storage_unavailable", "The original product image could not be read from storage.", 503) from error

        if not content:
            raise AIProviderError("invalid_image", "The original product image is empty. Upload it again.", 400)
        if len(content) > settings.MAX_UPLOAD_SIZE:
            raise AIProviderError("image_too_large", "The original product image exceeds the supported size.", 400)
        try:
            with Image.open(BytesIO(content)) as decoded:
                image_format = decoded.format
                width, height = decoded.size
                if image_format not in IMAGE_FORMATS:
                    raise AIProviderError("unsupported_image_format", "Use a JPEG, PNG, or WebP product image.", 400)
                if width < 1 or height < 1 or width * height > MAX_IMAGE_PIXELS:
                    raise AIProviderError("image_dimensions_unsupported", "The product image dimensions exceed the supported limit.", 400)
                decoded.verify()
        except AIProviderError:
            raise
        except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError) as error:
            raise AIProviderError("invalid_image", "The stored product image is not a valid image file.", 400) from error
        return content, image_format, width, height

    @staticmethod
    def _mean_brightness(content: bytes) -> float:
        try:
            with Image.open(BytesIO(content)) as source:
                thumbnail = source.convert("RGB")
                thumbnail.thumbnail((64, 64))
                brightness = ImageStat.Stat(thumbnail.convert("L")).mean[0]
                return float(brightness)
        except (UnidentifiedImageError, OSError, ValueError) as error:
            raise AIProviderError("invalid_image", "The product image could not be analyzed for automatic routing.", 400) from error

    @staticmethod
    def _validate_result(content: bytes) -> dict:
        if not content:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an empty image.", 502)
        try:
            with Image.open(BytesIO(content)) as decoded:
                image_format = decoded.format
                width, height = decoded.size
                if image_format not in IMAGE_FORMATS or width < 1 or height < 1:
                    raise AIProviderError("provider_invalid_response", "The Hugging Face Space returned an unsupported image.", 502)
                if width * height > MAX_IMAGE_PIXELS:
                    raise AIProviderError("provider_output_too_large", "The refined image dimensions exceed the supported limit.", 502)
                decoded.verify()
        except AIProviderError:
            raise
        except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError) as error:
            raise AIProviderError("provider_invalid_response", "The Hugging Face Space did not return a valid image file.", 502) from error
        extension, content_type = IMAGE_FORMATS[image_format]
        return {"format": image_format.lower(), "extension": extension, "content_type": content_type, "width": width, "height": height}

    @staticmethod
    def _start_job(*, user, image, model_name, requested_operation, routed_operation, desired_increase):
        with transaction.atomic():
            locked_image = ProductImage.objects.select_for_update().select_related("product").get(pk=image.pk)
            if locked_image.processing_status == ProductImage.ProcessingStatus.PROCESSING:
                raise AIProviderError("enhancement_in_progress", "This product image is already being refined.", 409)
            locked_image.processing_status = ProductImage.ProcessingStatus.PROCESSING
            locked_image.save(update_fields=["processing_status"])
            job = AIProcessingJob.objects.create(
                requested_by=user,
                kind=AIProcessingJob.Kind.IMAGE_ENHANCEMENT,
                status=AIProcessingJob.Status.PROCESSING,
                product=locked_image.product,
                product_image=locked_image,
                provider_name="huggingface_spaces",
                model_name=model_name,
                input_payload={
                    "operation": requested_operation,
                    "routed_operation": routed_operation,
                    "desired_increase": desired_increase,
                },
            )
        return locked_image, job

    @staticmethod
    def _save_enhanced_image(
        image: ProductImage,
        *,
        content: bytes,
        output_info: dict,
        provider_content_type: str,
        processing_time: float,
        model_name: str,
        operation: str,
        routed_operation: str,
        desired_increase: int | None,
    ) -> dict:
        old_name = image.enhanced_image.name
        old_url = image.enhanced_image_url
        old_metadata = image.enhanced_metadata
        image_file = ContentFile(content, name=f"refined.{output_info['extension']}")
        image_file.content_type = output_info["content_type"]
        new_name = ""
        try:
            image.enhanced_image.save(image_file.name, image_file, save=False)
            new_name = image.enhanced_image.name
            image.enhanced_image_url = image.enhanced_image.url
            image.enhanced_metadata = {
                "width": output_info["width"],
                "height": output_info["height"],
                "format": output_info["format"],
                "content_type": output_info["content_type"] or provider_content_type,
                "desired_increase": desired_increase,
                "processing_time": processing_time,
            }
            image.processing_status = ProductImage.ProcessingStatus.COMPLETED
            image.save(update_fields=["enhanced_image", "enhanced_image_url", "enhanced_metadata", "processing_status"])
        except StorageUploadError:
            if new_name:
                try:
                    image.enhanced_image.storage.delete(new_name)
                except (StorageUploadError, OSError):
                    pass
            image.enhanced_image.name = old_name
            image.enhanced_image_url = old_url
            image.enhanced_metadata = old_metadata
            image.processing_status = ProductImage.ProcessingStatus.FAILED
            image.save(update_fields=["enhanced_image", "enhanced_image_url", "enhanced_metadata", "processing_status"])
            raise
        except Exception:
            if new_name:
                try:
                    image.enhanced_image.storage.delete(new_name)
                except (StorageUploadError, OSError):
                    pass
            raise
        return {
            "enhanced_image_url": image.enhanced_image_url,
            "previous_enhanced_name": old_name,
        }

    @staticmethod
    def _fail_job(image: ProductImage | None, job: AIProcessingJob, error: AIProviderError) -> None:
        if image is not None:
            try:
                image.refresh_from_db()
                if image.processing_status == ProductImage.ProcessingStatus.PROCESSING:
                    image.processing_status = ProductImage.ProcessingStatus.FAILED
                    image.save(update_fields=["processing_status"])
            except ProductImage.DoesNotExist:
                pass
        if job.status == AIProcessingJob.Status.PROCESSING:
            job.status = AIProcessingJob.Status.FAILED
            job.error_code = error.code[:60]
            job.error_message = error.message[:255]
            job.finished_at = timezone.now()
            job.save(update_fields=["status", "error_code", "error_message", "finished_at", "updated_at"])
