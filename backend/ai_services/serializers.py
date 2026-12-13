from decimal import Decimal

from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from products.exceptions import StorageUnavailable
from products.storage import StorageUploadError
from .audio_validators import validate_audio_file
from .models import AIProcessingJob, AIUsageLimit


class HostedImageEnhancementRequestSerializer(serializers.Serializer):
    image_id = serializers.IntegerField(min_value=1)
    operation = serializers.ChoiceField(
        choices=("auto", "restore", "upscale", "low_light"),
        required=False,
        default="auto",
    )
    desired_increase = serializers.ChoiceField(choices=(2, 4), required=False, default=2)


class DescriptionGenerationRequestSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    language = serializers.CharField(max_length=40, required=False, default="English")
    tone = serializers.CharField(max_length=80, required=False, default="warm and informative")


class GroqProductDescriptionRequestSerializer(serializers.Serializer):
    transcription = serializers.CharField(max_length=16_000, trim_whitespace=True)
    additional_details = serializers.JSONField(required=False, default=dict)

    def to_internal_value(self, data):
        if isinstance(data, dict):
            unexpected = set(data) - {"transcription", "additional_details"}
            if unexpected:
                raise serializers.ValidationError({"detail": "Only transcription and additional_details are accepted."})
            if "transcription" in data and not isinstance(data["transcription"], str):
                raise serializers.ValidationError({"transcription": "Enter the transcription as text."})
        return super().to_internal_value(data)

    def validate_additional_details(self, details):
        if not isinstance(details, dict):
            raise serializers.ValidationError("Provide additional_details as an object of text values.")
        if len(details) > 10:
            raise serializers.ValidationError("Provide no more than 10 supplemental details.")

        cleaned = {}
        for key, value in details.items():
            if not isinstance(key, str) or not key.strip() or len(key.strip()) > 60:
                raise serializers.ValidationError("Each additional detail needs a name of 1 to 60 characters.")
            if not isinstance(value, str) or len(value) > 500:
                raise serializers.ValidationError("Each additional detail must be text of no more than 500 characters.")
            normalized_value = value.strip()
            if normalized_value:
                cleaned[key.strip()] = normalized_value
        return cleaned


class GeneratedProductFieldsSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=160, trim_whitespace=True)
    description = serializers.CharField(max_length=5_000, trim_whitespace=True)
    category = serializers.CharField(max_length=80, trim_whitespace=True)
    tags = serializers.ListField(
        child=serializers.CharField(max_length=80, allow_blank=True, trim_whitespace=True),
        max_length=20,
    )
    keywords = serializers.ListField(
        child=serializers.CharField(max_length=80, allow_blank=True, trim_whitespace=True),
        max_length=20,
    )

    @staticmethod
    def _remove_empty(values):
        return [value for value in values if value]

    def validate_tags(self, tags):
        return self._remove_empty(tags)

    def validate_keywords(self, keywords):
        return self._remove_empty(keywords)


class GeneratedProductDescriptionResponseSerializer(GeneratedProductFieldsSerializer):
    success = serializers.BooleanField()


class PriceEstimateRequestSerializer(serializers.Serializer):
    category = serializers.CharField(max_length=80, trim_whitespace=True)
    material = serializers.CharField(max_length=120, trim_whitespace=True)
    material_cost = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)
    labour_cost = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)
    additional_expenses = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=0, required=False, default="0"
    )
    production_hours = serializers.DecimalField(max_digits=7, decimal_places=2, min_value=0)
    complexity = serializers.ChoiceField(choices=("simple", "medium", "complex"))
    profit_margin = serializers.DecimalField(
        max_digits=5, decimal_places=2, min_value=0, max_value=300, required=False, allow_null=True
    )
    comparable_market_prices = serializers.ListField(
        child=serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01")),
        min_length=1,
        max_length=10,
        required=False,
        allow_null=True,
    )

    def to_internal_value(self, data):
        if isinstance(data, dict):
            allowed = {
                "category", "material", "material_cost", "labour_cost", "additional_expenses",
                "production_hours", "complexity", "profit_margin", "comparable_market_prices",
            }
            if set(data) - allowed:
                raise serializers.ValidationError({"detail": "The request contains unsupported fields."})
        return super().to_internal_value(data)

    def validate_category(self, value):
        if not value:
            raise serializers.ValidationError("Enter a product category.")
        return value

    def validate_material(self, value):
        if not value:
            raise serializers.ValidationError("Enter the product's primary material.")
        return value

    def validate_production_hours(self, value):
        if value > 1000:
            raise serializers.ValidationError("Production time cannot exceed 1,000 hours for one product.")
        return value

    def validate(self, attrs):
        max_cost = serializers.DecimalField(max_digits=10, decimal_places=2).to_internal_value("10000000")
        for field in ("material_cost", "labour_cost", "additional_expenses"):
            if attrs[field] > max_cost:
                raise serializers.ValidationError({field: "This amount exceeds the supported per-product limit of ₹10,000,000."})
        if sum((attrs["material_cost"], attrs["labour_cost"], attrs["additional_expenses"])) > max_cost:
            raise serializers.ValidationError({"detail": "Combined product costs cannot exceed ₹10,000,000."})
        if any(value > max_cost for value in (attrs.get("comparable_market_prices") or [])):
            raise serializers.ValidationError({"comparable_market_prices": "Comparable prices cannot exceed ₹10,000,000."})
        return attrs


class PriceEstimateResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    currency = serializers.ChoiceField(choices=["INR"])
    minimum_price = serializers.FloatField(min_value=0)
    maximum_price = serializers.FloatField(min_value=0)
    recommended_price = serializers.FloatField(min_value=0)
    pricing_method = serializers.ChoiceField(choices=["cost_based"])
    confidence = serializers.ChoiceField(choices=["indicative"])
    explanation = serializers.ListField(child=serializers.CharField())


class VoiceTranscriptionRequestSerializer(serializers.Serializer):
    audio = serializers.FileField(write_only=True)

    def validate_audio(self, audio):
        return validate_audio_file(audio)


class VoiceTranslationRequestSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=16_000, trim_whitespace=True)
    source_language = serializers.CharField(max_length=64, required=False, allow_blank=True, default="")


class VoiceListingGenerationRequestSerializer(serializers.Serializer):
    english_transcription = serializers.CharField(max_length=16_000, trim_whitespace=True)


class VoiceTranscriptionResultSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=["succeeded"])
    transcript = serializers.CharField()
    detected_language = serializers.CharField(allow_null=True, allow_blank=True)


class GroqVoiceTranscriptionResultSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    detected_language = serializers.CharField(allow_null=True, allow_blank=True)
    original_transcription = serializers.CharField()
    english_transcription = serializers.CharField(allow_blank=True)
    translated = serializers.BooleanField()
    provider = serializers.ChoiceField(choices=["groq", "browser"])
    translation_error = serializers.CharField(required=False, allow_blank=True)
    error_code = serializers.CharField(required=False, allow_blank=True)
    provider_error_code = serializers.CharField(required=False, allow_blank=True)


class VoiceTranslationResultSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=["succeeded"])
    english_text = serializers.CharField()
    translated = serializers.BooleanField()


class GeneratedProductListingSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=["succeeded"])
    title = serializers.CharField()
    description = serializers.CharField()
    category = serializers.CharField()
    tags = serializers.ListField(child=serializers.CharField())
    keywords = serializers.ListField(child=serializers.CharField())


class AIProcessingJobSerializer(serializers.ModelSerializer):
    input_payload = serializers.SerializerMethodField()
    result_payload = serializers.SerializerMethodField()

    class Meta:
        model = AIProcessingJob
        fields = ["id", "kind", "status", "product", "product_image", "input_payload", "result_payload",
                  "error_code", "error_message", "created_at", "updated_at", "finished_at"]
        read_only_fields = fields

    @extend_schema_field(serializers.JSONField())
    def get_result_payload(self, obj):
        payload = dict(obj.result_payload or {})
        if obj.kind == AIProcessingJob.Kind.IMAGE_ENHANCEMENT and obj.product_image_id:
            # Provider, model, remote job ID, and provider request IDs are
            # operational metadata. Keep them in PostgreSQL, but expose only
            # the provider-neutral result contract to clients.
            public_fields = {
                "status", "processing_time", "original_image_url",
                "enhanced_image_url", "width", "height", "format",
            }
            payload = {key: value for key, value in payload.items() if key in public_fields}
            image = obj.product_image.enhanced_image
            if image:
                try:
                    payload["enhanced_image_url"] = image.url
                except StorageUploadError as error:
                    raise StorageUnavailable() from error
        return payload

    @extend_schema_field(serializers.JSONField())
    def get_input_payload(self, obj):
        payload = dict(obj.input_payload or {})
        if obj.kind != AIProcessingJob.Kind.IMAGE_ENHANCEMENT:
            return payload
        public_fields = {"operation", "routed_operation", "desired_increase"}
        return {key: value for key, value in payload.items() if key in public_fields}


class AIUsageLimitAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIUsageLimit
        fields = ["module", "per_user_per_hour", "per_ip_per_hour", "max_concurrent"]

    def validate_per_user_per_hour(self, value):
        if not 1 <= value <= 10_000:
            raise serializers.ValidationError("Choose a limit from 1 to 10,000 requests per hour.")
        return value

    def validate_per_ip_per_hour(self, value):
        if not 1 <= value <= 10_000:
            raise serializers.ValidationError("Choose a limit from 1 to 10,000 requests per hour.")
        return value

    def validate_max_concurrent(self, value):
        if not 1 <= value <= 100:
            raise serializers.ValidationError("Choose a concurrency limit from 1 to 100.")
        return value


class DemoAccessAdminUpdateSerializer(serializers.Serializer):
    initialize = serializers.BooleanField(required=False)
    enabled = serializers.BooleanField(required=False)
    ai_enabled = serializers.BooleanField(required=False)
    duration_days = serializers.IntegerField(required=False, min_value=1, max_value=30)
    starts_at = serializers.DateTimeField(required=False, allow_null=True)
    expires_at = serializers.DateTimeField(required=False, allow_null=True)
    global_requests_per_hour = serializers.IntegerField(required=False, min_value=1, max_value=1_000_000)
    global_max_concurrent = serializers.IntegerField(required=False, min_value=1, max_value=100)
    limits = AIUsageLimitAdminSerializer(many=True, required=False)

    def validate_limits(self, value):
        modules = [limit["module"] for limit in value]
        if len(modules) != len(set(modules)):
            raise serializers.ValidationError("Provide each AI module limit at most once.")
        return value

    def validate(self, attrs):
        if ("starts_at" in attrs) != ("expires_at" in attrs):
            raise serializers.ValidationError("Set both starts_at and expires_at together.")
        if attrs.get("starts_at") and attrs.get("expires_at") and attrs["expires_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError({"expires_at": "Expiration must be later than the start time."})
        return attrs


class DemoAccessStatusSerializer(serializers.Serializer):
    initialized = serializers.BooleanField()
    enabled = serializers.BooleanField()
    ai_enabled = serializers.BooleanField()
    starts_at = serializers.DateTimeField(allow_null=True)
    expires_at = serializers.DateTimeField(allow_null=True)
    expired = serializers.BooleanField()
    not_started = serializers.BooleanField()
    remaining_seconds = serializers.IntegerField(allow_null=True)


class DemoAccessDashboardSerializer(serializers.Serializer):
    demo = serializers.JSONField()
    global_limits = serializers.JSONField()
    usage = serializers.JSONField()
    limits = serializers.ListField(child=serializers.JSONField())
    provider_health = serializers.JSONField()
