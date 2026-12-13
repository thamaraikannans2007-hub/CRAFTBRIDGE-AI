import logging
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from accounts.permissions import IsArtisan
from config.throttles import LoggedScopedRateThrottle
from products.models import Product, ProductImage
from .models import AIProcessingJob, AIUsageEvent, AIUsageLimit, DemoAccessAuditLog
from .demo_access import (
    AIUsageRun,
    DemoAccessError,
    assert_demo_access,
    ensure_default_module_limits,
    finish_usage_for_job,
    get_demo_configuration,
    public_demo_status,
)
from .providers import AIProviderError
from .serializers import (
    AIProcessingJobSerializer,
    DescriptionGenerationRequestSerializer,
    GeneratedProductDescriptionResponseSerializer,
    GeneratedProductListingSerializer,
    GroqProductDescriptionRequestSerializer,
    GroqVoiceTranscriptionResultSerializer,
    HostedImageEnhancementRequestSerializer,
    PriceEstimateRequestSerializer,
    PriceEstimateResponseSerializer,
    VoiceListingGenerationRequestSerializer,
    VoiceTranscriptionRequestSerializer,
    VoiceTranscriptionResultSerializer,
    VoiceTranslationRequestSerializer,
    VoiceTranslationResultSerializer,
    DemoAccessAdminUpdateSerializer,
    DemoAccessDashboardSerializer,
    DemoAccessStatusSerializer,
)
from .services import AIProcessingService
from .image_enhancement import HostedImageEnhancementService
from .voice_listing import VoiceListingService
from .groq_speech import GroqSpeechService, SpeechTranslationError
from .groq_product_description import GroqProductDescriptionService
from .price_estimation import estimate_product_price
from products.serializers import ProductImageSerializer

logger = logging.getLogger(__name__)


def job_response(job):
    response_status = status.HTTP_200_OK
    if job.status == AIProcessingJob.Status.FAILED:
        response_status = {
            "integration_not_configured": status.HTTP_503_SERVICE_UNAVAILABLE,
            "storage_unavailable": status.HTTP_503_SERVICE_UNAVAILABLE,
            "provider_timeout": status.HTTP_504_GATEWAY_TIMEOUT,
            "provider_rate_limited": status.HTTP_429_TOO_MANY_REQUESTS,
            "enhancement_in_progress": status.HTTP_409_CONFLICT,
            "provider_authentication_failed": status.HTTP_503_SERVICE_UNAVAILABLE,
        }.get(job.error_code, status.HTTP_502_BAD_GATEWAY)
    return Response(AIProcessingJobSerializer(job).data, status=response_status)


def provider_error_response(error: AIProviderError):
    return Response({"detail": error.message, "error_code": error.code}, status=error.http_status)


def demo_access_error_response(error: DemoAccessError):
    return Response(
        {"success": False, "code": error.code, "message": error.message},
        status=error.http_status,
    )


def begin_ai_usage(request, *, module: str, provider: str, model: str = ""):
    try:
        return AIUsageRun.begin(
            request=request, user=request.user, module=module, provider=provider, model=model,
        ), None
    except DemoAccessError as error:
        logger.warning("ai_usage_rejected module=%s error_code=%s", module, error.code)
        if error.code != "INVALID_IDEMPOTENCY_KEY":
            AIUsageEvent.objects.create(
                user=request.user,
                module=module,
                provider=provider[:60],
                model=model[:120],
                status=AIUsageEvent.Status.REJECTED,
                error_code=error.code[:60],
            )
        return None, demo_access_error_response(error)


class TranscribeVoiceProductView(APIView):
    """Compatibility endpoint preserving the original response contract."""

    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "speech_transcription"

    @extend_schema(request=VoiceTranscriptionRequestSerializer, responses={200: VoiceTranscriptionResultSerializer, 400: dict, 502: dict, 503: dict, 504: dict})
    def post(self, request):
        serializer = VoiceTranscriptionRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usage, error_response = begin_ai_usage(request, module="speech_to_text", provider="groq", model=settings.GROQ_STT_MODEL)
        if error_response:
            return error_response
        try:
            result = GroqSpeechService().transcribe_original(serializer.validated_data["audio"])
        except AIProviderError as error:
            usage.finish(success=False, error_code=error.code)
            return provider_error_response(error)
        usage.finish(success=True)
        return Response({
            "status": "succeeded",
            "transcript": result["original_transcription"],
            "detected_language": result["detected_language"],
        })


class GroqTranscribeVoiceProductView(APIView):
    """Server-only Groq transcription; non-English translation uses original audio."""

    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "speech_transcription"

    @extend_schema(
        request=VoiceTranscriptionRequestSerializer,
        responses={200: GroqVoiceTranscriptionResultSerializer, 400: dict, 429: dict, 502: dict, 503: dict, 504: dict},
    )
    def post(self, request):
        serializer = VoiceTranscriptionRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usage, error_response = begin_ai_usage(request, module="speech_to_text", provider="groq", model=settings.GROQ_STT_MODEL)
        if error_response:
            return error_response
        try:
            result = GroqSpeechService().transcribe(serializer.validated_data["audio"])
        except SpeechTranslationError as error:
            logger.warning("speech_transcription_failed error_code=%s", error.code)
            usage.finish(success=False, error_code=error.code)
            return Response({
                "success": False,
                "detected_language": error.detected_language,
                "original_transcription": error.original_transcription,
                "english_transcription": "",
                "translated": False,
                "provider": "groq",
                "translation_error": error.message,
                "error_code": error.code,
                "provider_error_code": error.provider_error_code,
            }, status=error.http_status)
        except AIProviderError as error:
            logger.warning("speech_transcription_failed error_code=%s", error.code)
            usage.finish(success=False, error_code=error.code)
            return provider_error_response(error)
        usage.finish(success=True)
        return Response(result)


class TranslateVoiceProductView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "translation"

    @extend_schema(request=VoiceTranslationRequestSerializer, responses={200: VoiceTranslationResultSerializer, 400: dict, 502: dict, 503: dict, 504: dict})
    def post(self, request):
        serializer = VoiceTranslationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data["source_language"].strip().lower() in {"en", "english"}:
            result = VoiceListingService().translate(**serializer.validated_data)
            return Response({"status": "succeeded", **result})
        usage, error_response = begin_ai_usage(request, module="translation", provider="configured_text_provider")
        if error_response:
            return error_response
        try:
            result = VoiceListingService().translate(**serializer.validated_data)
        except AIProviderError as error:
            usage.finish(success=False, error_code=error.code)
            return provider_error_response(error)
        usage.finish(success=True)
        return Response({"status": "succeeded", **result})


class GenerateVoiceProductListingView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "listing_generation"

    @extend_schema(request=VoiceListingGenerationRequestSerializer, responses={200: GeneratedProductListingSerializer, 400: dict, 502: dict, 503: dict, 504: dict})
    def post(self, request):
        serializer = VoiceListingGenerationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usage, error_response = begin_ai_usage(request, module="listing_generation", provider="configured_text_provider")
        if error_response:
            return error_response
        try:
            result = VoiceListingService().generate_listing(**serializer.validated_data)
        except AIProviderError as error:
            usage.finish(success=False, error_code=error.code)
            return provider_error_response(error)
        usage.finish(success=True)
        return Response({"status": "succeeded", **result})


class HostedEnhanceProductImageView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "image_enhancement"

    @extend_schema(request=HostedImageEnhancementRequestSerializer, responses={202: dict, 400: dict, 429: dict, 502: dict, 503: dict, 504: dict})
    def post(self, request):
        serializer = HostedImageEnhancementRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        image = get_object_or_404(
            ProductImage.objects.select_related("product"),
            pk=serializer.validated_data["image_id"],
            product__owner=request.user,
        )
        usage, error_response = begin_ai_usage(request, module="image_enhancement", provider="huggingface_spaces")
        if error_response:
            return error_response
        try:
            job = HostedImageEnhancementService().start(
                user=request.user,
                image=image,
                operation=serializer.validated_data["operation"],
                desired_increase=int(serializer.validated_data["desired_increase"]),
            )
        except AIProviderError as error:
            usage.finish(success=False, error_code=error.code)
            return Response(
                {"success": False, "detail": error.message, "error_code": error.code},
                status=error.http_status,
            )
        except Exception:
            usage.finish(success=False, error_code="processing_failed")
            return Response(
                {"success": False, "detail": "Image refinement could not be started. Keep the original image and try again.", "error_code": "processing_failed"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        usage.keep_processing(job=job)

        image.refresh_from_db()
        image_data = ProductImageSerializer(image).data
        return Response({
            "success": True,
            "status": job.status,
            "job_id": job.pk,
            "original_image_url": image_data["original_image_url"],
            "enhanced_image_url": image_data["enhanced_image_url"],
            "processing_time": 0.0,
            "image": image_data,
        }, status=status.HTTP_202_ACCEPTED)


class GenerateProductDescriptionView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "description_generation"

    @extend_schema(
        request=GroqProductDescriptionRequestSerializer,
        responses={200: GeneratedProductDescriptionResponseSerializer, 400: dict, 429: dict, 502: dict, 503: dict, 504: dict},
    )
    def post(self, request):
        # New Voice Studio contract: generate a validated draft without writing
        # generated content to Product or AIProcessingJob. Product persistence
        # happens only after the artisan explicitly approves it.
        if "transcription" in request.data or "additional_details" in request.data:
            serializer = GroqProductDescriptionRequestSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            usage, error_response = begin_ai_usage(
                request, module="description_generation", provider="groq", model=settings.GROQ_MODEL,
            )
            if error_response:
                return error_response
            try:
                generated = GroqProductDescriptionService().generate(**serializer.validated_data)
            except AIProviderError as error:
                usage.finish(success=False, error_code=error.code)
                return Response(
                    {"success": False, "detail": error.message, "error_code": error.code},
                    status=error.http_status,
                )
            usage.finish(success=True)
            return Response({"success": True, **generated})

        # Keep the existing product_id-based job API operational for older
        # clients. New product listings use the Groq draft contract above.
        serializer = DescriptionGenerationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = get_object_or_404(Product, pk=serializer.validated_data["product_id"], owner=request.user)
        usage, error_response = begin_ai_usage(request, module="description_generation", provider="configured_text_provider")
        if error_response:
            return error_response
        job = AIProcessingService().generate_description(
            user=request.user, product=product,
            language=serializer.validated_data["language"], tone=serializer.validated_data["tone"],
        )
        usage.finish(
            success=job.status == AIProcessingJob.Status.SUCCEEDED,
            error_code=job.error_code,
        )
        return job_response(job)


class EstimateProductPriceView(APIView):
    """Return an indicative price range from the artisan's declared costs."""

    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "price_estimation"

    @extend_schema(
        request=PriceEstimateRequestSerializer,
        responses={200: PriceEstimateResponseSerializer, 400: dict, 401: dict, 429: dict},
    )
    def post(self, request):
        serializer = PriceEstimateRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usage, error_response = begin_ai_usage(request, module="price_estimation", provider="cost_based")
        if error_response:
            return error_response
        try:
            estimate = estimate_product_price(**serializer.validated_data)
        except Exception:
            usage.finish(success=False, error_code="calculation_failed")
            raise
        usage.finish(success=True)
        response_serializer = PriceEstimateResponseSerializer(instance=estimate)
        return Response(response_serializer.data)


class AIJobListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AIProcessingJobSerializer

    def get_queryset(self):
        queryset = AIProcessingJob.objects.filter(requested_by=self.request.user).select_related("product_image")
        kind = self.request.query_params.get("kind")
        state = self.request.query_params.get("status")
        product_image_id = self.request.query_params.get("product_image")
        if kind in AIProcessingJob.Kind.values:
            queryset = queryset.filter(kind=kind)
        if state in AIProcessingJob.Status.values:
            queryset = queryset.filter(status=state)
        if product_image_id and product_image_id.isdecimal():
            queryset = queryset.filter(product_image_id=int(product_image_id))
        return queryset


class AIJobDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AIProcessingJobSerializer

    def get_queryset(self):
        return AIProcessingJob.objects.filter(requested_by=self.request.user).select_related("product_image")

    def retrieve(self, request, *args, **kwargs):
        job = self.get_object()
        if job.kind == AIProcessingJob.Kind.IMAGE_ENHANCEMENT and job.status == AIProcessingJob.Status.PROCESSING:
            try:
                assert_demo_access(module="image_enhancement")
            except DemoAccessError as error:
                return demo_access_error_response(error)
            HostedImageEnhancementService().refresh_job(job)
            job.refresh_from_db()
            finish_usage_for_job(job)
        serializer = self.get_serializer(job)
        return Response(serializer.data)


class DemoAccessStatusView(APIView):
    """Authenticated read-only status so clients can explain expired access."""

    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses={200: DemoAccessStatusSerializer})
    def get(self, request):
        return Response(public_demo_status())


class IsDemoAdministrator(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


class DemoAccessAdminView(APIView):
    """Superuser-only controls and aggregate usage/health diagnostics."""

    permission_classes = [permissions.IsAuthenticated, IsDemoAdministrator]

    @staticmethod
    def _provider_health():
        return {
            "image_enhancement": {
                "provider": "huggingface_spaces",
                "configured": bool(settings.HF_REALESRGAN_SPACE and settings.HF_ZERODCE_SPACE),
                "authentication_configured": bool(settings.HF_TOKEN),
                "health_check": "not_probed_to_avoid_provider_requests",
            },
            "speech_to_text": {
                "provider": "groq",
                "configured": bool(settings.GROQ_API_KEY and settings.GROQ_STT_FREE_TIER_CONFIRMED),
                "free_tier_confirmed": settings.GROQ_STT_FREE_TIER_CONFIRMED,
                "health_check": "not_probed_to_avoid_provider_requests",
            },
            "description_generation": {
                "provider": "groq_or_configured_text_provider",
                "groq_configured": bool(settings.GROQ_API_KEY and settings.GROQ_MODEL),
                "alternate_configured": bool(settings.AI_PROVIDER_URL and settings.AI_PROVIDER_API_KEY),
                "health_check": "not_probed_to_avoid_provider_requests",
            },
            "translation_and_listing": {
                "provider": "configured_text_provider",
                "configured": bool(settings.AI_PROVIDER_URL and settings.AI_PROVIDER_API_KEY),
                "health_check": "not_probed_to_avoid_provider_requests",
            },
            "price_estimation": {"provider": "cost_based", "configured": True, "health_check": "local"},
        }

    @staticmethod
    def _dashboard_payload(config):
        ensure_default_module_limits()
        now = timezone.now()
        events = AIUsageEvent.objects.all()
        by_module = {
            item["module"]: item
            for item in events.values("module").annotate(
                total=Count("id"),
                succeeded=Count("id", filter=Q(status=AIUsageEvent.Status.SUCCEEDED)),
                failed=Count("id", filter=Q(status=AIUsageEvent.Status.FAILED)),
                processing=Count("id", filter=Q(status=AIUsageEvent.Status.PROCESSING)),
            )
        }
        errors = list(
            events.exclude(error_code="").values("error_code").annotate(total=Count("id")).order_by("-total", "error_code")[:20]
        )
        limits = list(AIUsageLimit.objects.values("module", "per_user_per_hour", "per_ip_per_hour", "max_concurrent"))
        recent_total = events.filter(request_timestamp__gte=now - timedelta(hours=1)).exclude(status=AIUsageEvent.Status.REJECTED).count()
        status_payload = public_demo_status()
        return {
            "demo": status_payload,
            "global_limits": {
                "requests_per_hour": config.global_requests_per_hour if config else settings.AI_USAGE_GLOBAL_REQUESTS_PER_HOUR,
                "max_concurrent": config.global_max_concurrent if config else settings.AI_USAGE_GLOBAL_MAX_CONCURRENT,
                "requests_last_hour": recent_total,
            },
            "usage": {
                "total_requests": events.count(),
                "by_module": by_module,
                "provider_errors": errors,
            },
            "limits": limits,
            "provider_health": DemoAccessAdminView._provider_health(),
        }

    @extend_schema(responses={200: DemoAccessDashboardSerializer})
    def get(self, request):
        config = get_demo_configuration(initialize=False)
        return Response(self._dashboard_payload(config))

    @transaction.atomic
    @extend_schema(request=DemoAccessAdminUpdateSerializer, responses={200: DemoAccessDashboardSerializer, 400: dict, 403: dict})
    def patch(self, request):
        serializer = DemoAccessAdminUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        changes = serializer.validated_data
        if not changes:
            return Response({"detail": "Provide at least one configuration change."}, status=status.HTTP_400_BAD_REQUEST)
        if any(field in changes for field in ("starts_at", "expires_at", "duration_days")) and not settings.DEMO_ADMIN_OVERRIDE:
            return Response(
                {"detail": "Changing the demonstration duration or timestamps requires DEMO_ADMIN_OVERRIDE=true. This does not reset an existing timer."},
                status=status.HTTP_403_FORBIDDEN,
            )

        config = get_demo_configuration(initialize=True, lock=True)
        ensure_default_module_limits()
        before = {
            "enabled": config.enabled,
            "ai_enabled": config.ai_enabled,
            "starts_at": config.starts_at.isoformat() if config.starts_at else None,
            "expires_at": config.expires_at.isoformat() if config.expires_at else None,
            "global_requests_per_hour": config.global_requests_per_hour,
            "global_max_concurrent": config.global_max_concurrent,
        }
        limit_changes = changes.pop("limits", [])
        initialize = changes.pop("initialize", False)
        for field in ("enabled", "ai_enabled", "duration_days", "starts_at", "expires_at", "global_requests_per_hour", "global_max_concurrent"):
            if field in changes:
                setattr(config, field, changes[field])
        if "starts_at" in changes and config.starts_at and "expires_at" not in changes and config.duration_days:
            config.expires_at = config.starts_at + timedelta(days=config.duration_days)
        if "expires_at" in changes and config.expires_at and "starts_at" not in changes and config.duration_days:
            config.starts_at = config.expires_at - timedelta(days=config.duration_days)
        if "duration_days" in changes and config.starts_at and "expires_at" not in changes:
            config.expires_at = config.starts_at + timedelta(days=config.duration_days)
        config.updated_by = request.user
        config.save()

        for limit_data in limit_changes:
            module = limit_data.pop("module")
            AIUsageLimit.objects.filter(module=module).update(**limit_data)
        after = {
            "enabled": config.enabled,
            "ai_enabled": config.ai_enabled,
            "starts_at": config.starts_at.isoformat() if config.starts_at else None,
            "expires_at": config.expires_at.isoformat() if config.expires_at else None,
            "global_requests_per_hour": config.global_requests_per_hour,
            "global_max_concurrent": config.global_max_concurrent,
            "updated_limits": limit_changes,
            "initialized_by_admin": initialize,
        }
        DemoAccessAuditLog.objects.create(actor=request.user, action="configuration_updated", changes={"before": before, "after": after})
        return Response(self._dashboard_payload(config))
