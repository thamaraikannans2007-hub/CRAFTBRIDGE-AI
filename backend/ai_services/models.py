from django.conf import settings
from django.db import models
from django.db.models import F, Q
from django.core.exceptions import ValidationError
from django.utils import timezone

from products.models import Product, ProductImage


class AIProcessingJob(models.Model):
    class Kind(models.TextChoices):
        IMAGE_ENHANCEMENT = "image_enhancement", "Image enhancement"
        DESCRIPTION_GENERATION = "description_generation", "Description generation"

    class Status(models.TextChoices):
        PROCESSING = "processing", "Processing"
        SUCCEEDED = "succeeded", "Succeeded"
        FAILED = "failed", "Failed"

    requested_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="ai_jobs")
    kind = models.CharField(max_length=24, choices=Kind.choices)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PROCESSING)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, related_name="ai_jobs", null=True, blank=True)
    product_image = models.ForeignKey(ProductImage, on_delete=models.SET_NULL, related_name="ai_jobs", null=True, blank=True)
    provider_name = models.CharField(max_length=32, blank=True, default="")
    model_name = models.CharField(max_length=120, blank=True, default="")
    provider_job_id = models.CharField(max_length=255, blank=True, default="")
    input_payload = models.JSONField(default=dict, blank=True)
    result_payload = models.JSONField(default=dict, blank=True)
    error_code = models.CharField(max_length=60, blank=True)
    error_message = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at", "id"]
        indexes = [models.Index(fields=["requested_by", "status", "created_at"])]
        constraints = [
            models.CheckConstraint(
                condition=Q(kind__in=["image_enhancement", "description_generation"]),
                name="ai_job_valid_kind",
            ),
            models.CheckConstraint(
                condition=Q(status__in=["processing", "succeeded", "failed"]),
                name="ai_job_valid_status",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.kind} — {self.status} ({self.pk})"


class DemoAccessConfiguration(models.Model):
    """Persistent, singleton access policy for the temporary AI demonstration."""

    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    enabled = models.BooleanField(default=True)
    ai_enabled = models.BooleanField(default=True)
    duration_days = models.PositiveSmallIntegerField(default=7)
    starts_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    initialized_at = models.DateTimeField(null=True, blank=True)
    global_requests_per_hour = models.PositiveIntegerField(default=300)
    global_max_concurrent = models.PositiveSmallIntegerField(default=3)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="updated_ai_demo_configs",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(id=1), name="ai_demo_config_singleton"),
            models.CheckConstraint(condition=Q(duration_days__gte=1, duration_days__lte=30), name="ai_demo_duration_bounds"),
            models.CheckConstraint(condition=Q(global_requests_per_hour__gte=1), name="ai_demo_global_hourly_positive"),
            models.CheckConstraint(condition=Q(global_max_concurrent__gte=1, global_max_concurrent__lte=100), name="ai_demo_global_concurrent_bounds"),
            models.CheckConstraint(condition=Q(starts_at__isnull=True) | Q(expires_at__gt=F("starts_at")), name="ai_demo_expiry_after_start"),
        ]

    def save(self, *args, **kwargs):
        self.pk = 1
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return "CraftBridge AI demonstration access"


class AIUsageLimit(models.Model):
    class Module(models.TextChoices):
        IMAGE_ENHANCEMENT = "image_enhancement", "Image enhancement"
        SPEECH_TO_TEXT = "speech_to_text", "Speech to text"
        TRANSLATION = "translation", "Translation"
        DESCRIPTION_GENERATION = "description_generation", "Description generation"
        LISTING_GENERATION = "listing_generation", "Product listing generation"
        PRICE_ESTIMATION = "price_estimation", "Price estimation"

    module = models.CharField(max_length=32, choices=Module.choices, unique=True)
    per_user_per_hour = models.PositiveIntegerField(default=10)
    per_ip_per_hour = models.PositiveIntegerField(default=20)
    max_concurrent = models.PositiveSmallIntegerField(default=3)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["module"]
        constraints = [
            models.CheckConstraint(condition=Q(module__in=["image_enhancement", "speech_to_text", "translation", "description_generation", "listing_generation", "price_estimation"]), name="ai_usage_limit_valid_module"),
            models.CheckConstraint(condition=Q(per_user_per_hour__gte=1, per_user_per_hour__lte=10000), name="ai_usage_user_limit_bounds"),
            models.CheckConstraint(condition=Q(per_ip_per_hour__gte=1, per_ip_per_hour__lte=10000), name="ai_usage_ip_limit_bounds"),
            models.CheckConstraint(condition=Q(max_concurrent__gte=1, max_concurrent__lte=100), name="ai_usage_concurrent_bounds"),
        ]

    def __str__(self) -> str:
        return self.get_module_display()


class AIUsageEvent(models.Model):
    class Status(models.TextChoices):
        PROCESSING = "processing", "Processing"
        SUCCEEDED = "succeeded", "Succeeded"
        FAILED = "failed", "Failed"
        REJECTED = "rejected", "Rejected"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="ai_usage_events")
    module = models.CharField(max_length=32, choices=AIUsageLimit.Module.choices)
    provider = models.CharField(max_length=60, blank=True, default="")
    model = models.CharField(max_length=120, blank=True, default="")
    request_timestamp = models.DateTimeField(default=timezone.now, db_index=True)
    started_at = models.DateTimeField(default=timezone.now)
    finished_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PROCESSING)
    processing_duration_ms = models.PositiveIntegerField(null=True, blank=True)
    estimated_usage = models.DecimalField(max_digits=12, decimal_places=4, null=True, blank=True)
    error_code = models.CharField(max_length=60, blank=True, default="")
    ip_hash = models.CharField(max_length=64, blank=True, default="")
    request_key_hash = models.CharField(max_length=64, null=True, blank=True)
    ai_job = models.OneToOneField(
        AIProcessingJob, on_delete=models.SET_NULL, null=True, blank=True, related_name="usage_event",
    )

    class Meta:
        ordering = ["-request_timestamp", "id"]
        indexes = [
            models.Index(fields=["module", "request_timestamp", "status"], name="ai_usage_module_time_idx"),
            models.Index(fields=["user", "module", "request_timestamp"], name="ai_usage_user_time_idx"),
            models.Index(fields=["ip_hash", "module", "request_timestamp"], name="ai_usage_ip_time_idx"),
        ]
        constraints = [
            models.CheckConstraint(condition=Q(module__in=["image_enhancement", "speech_to_text", "translation", "description_generation", "listing_generation", "price_estimation"]), name="ai_usage_valid_module"),
            models.CheckConstraint(condition=Q(status__in=["processing", "succeeded", "failed", "rejected"]), name="ai_usage_valid_status"),
            models.UniqueConstraint(
                fields=["user", "module", "request_key_hash"],
                condition=Q(request_key_hash__isnull=False),
                name="ai_usage_idempotency_key_unique",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.module} — {self.status} ({self.pk})"


class DemoAccessAuditLog(models.Model):
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="ai_demo_audit_events")
    action = models.CharField(max_length=40)
    changes = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at", "id"]

    def __str__(self) -> str:
        return f"{self.action} at {self.created_at:%Y-%m-%d %H:%M UTC}"


class ImageEnhancementProviderConfiguration(models.Model):
    """Legacy database row retained for migration/data compatibility; no runtime code reads it."""

    PROVIDER_CHOICES = (
        ("", "Use environment setting"),
        ("krea", "Krea (implemented)"),
        ("cloudinary", "Cloudinary (not implemented)"),
        ("clipdrop", "Clipdrop (not implemented)"),
        ("replicate", "Replicate (not implemented)"),
    )

    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    active_provider = models.CharField(
        max_length=32,
        choices=PROVIDER_CHOICES,
        blank=True,
        default="",
        help_text="An explicit provider override. Leave blank to use IMAGE_ENHANCEMENT_PROVIDER.",
    )
    fallback_enabled = models.BooleanField(
        default=False,
        help_text="Enable provider fallback only when the primary submission fails with a safe-to-retry error.",
    )
    fallback_provider = models.CharField(
        max_length=32,
        choices=PROVIDER_CHOICES,
        blank=True,
        default="",
        help_text="Used only when fallback is enabled. Leave blank to disable the admin fallback.",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(id=1), name="ai_enhancement_config_singleton"),
            models.CheckConstraint(
                condition=Q(active_provider__in=["", "krea", "cloudinary", "clipdrop", "replicate"]),
                name="ai_enhancement_config_active_provider",
            ),
            models.CheckConstraint(
                condition=Q(fallback_provider__in=["", "krea", "cloudinary", "clipdrop", "replicate"]),
                name="ai_enhancement_config_fallback_provider",
            ),
        ]

    def clean(self):
        super().clean()
        if self.fallback_enabled and not self.fallback_provider:
            raise ValidationError({"fallback_provider": "Choose a fallback provider or turn fallback off."})
        if self.fallback_enabled and self.active_provider and self.active_provider == self.fallback_provider:
            raise ValidationError({"fallback_provider": "The fallback provider must differ from the active provider."})

    def save(self, *args, **kwargs):
        self.pk = 1
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.active_provider or "Environment provider selection"
