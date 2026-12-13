from django.contrib import admin
from .models import (
    AIProcessingJob,
    AIUsageEvent,
    AIUsageLimit,
    DemoAccessAuditLog,
    DemoAccessConfiguration,
)


@admin.register(AIProcessingJob)
class AIProcessingJobAdmin(admin.ModelAdmin):
    list_display = ("id", "requested_by", "kind", "status", "created_at", "finished_at")
    list_filter = ("kind", "status")
    search_fields = ("requested_by__email", "error_code")
    readonly_fields = ("created_at", "updated_at", "finished_at", "input_payload", "result_payload", "error_code", "error_message")


class SuperuserOnlyAdmin(admin.ModelAdmin):
    def has_module_permission(self, request):
        return bool(request.user.is_superuser)

    def has_view_permission(self, request, obj=None):
        return bool(request.user.is_superuser)

    def has_add_permission(self, request):
        return bool(request.user.is_superuser)

    def has_change_permission(self, request, obj=None):
        return bool(request.user.is_superuser)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(DemoAccessConfiguration)
class DemoAccessConfigurationAdmin(SuperuserOnlyAdmin):
    list_display = ("enabled", "ai_enabled", "starts_at", "expires_at", "duration_days", "updated_at")
    readonly_fields = ("created_at", "updated_at", "initialized_at")
    fieldsets = (
        ("Demo access", {"fields": ("enabled", "ai_enabled", "duration_days", "starts_at", "expires_at", "initialized_at")}),
        ("Usage controls", {"fields": ("global_requests_per_hour", "global_max_concurrent")}),
        ("Audit", {"fields": ("updated_by", "created_at", "updated_at")}),
    )

    def save_model(self, request, obj, form, change):
        from .models import DemoAccessAuditLog

        before = {key: str(form.initial.get(key, "")) for key in form.changed_data}
        obj.updated_by = request.user
        super().save_model(request, obj, form, change)
        after = {key: str(getattr(obj, key, "")) for key in form.changed_data}
        DemoAccessAuditLog.objects.create(
            actor=request.user,
            action="django_admin_configuration_updated",
            changes={"before": before, "after": after},
        )

    def get_readonly_fields(self, request, obj=None):
        readonly = list(super().get_readonly_fields(request, obj))
        from django.conf import settings

        if not settings.DEMO_ADMIN_OVERRIDE:
            readonly.extend(["duration_days", "starts_at", "expires_at"])
        return tuple(readonly)


@admin.register(AIUsageLimit)
class AIUsageLimitAdmin(SuperuserOnlyAdmin):
    list_display = ("module", "per_user_per_hour", "per_ip_per_hour", "max_concurrent", "updated_at")
    list_editable = ("per_user_per_hour", "per_ip_per_hour", "max_concurrent")

    def save_model(self, request, obj, form, change):
        from .models import DemoAccessAuditLog

        before = {key: form.initial.get(key) for key in form.changed_data}
        super().save_model(request, obj, form, change)
        after = {key: getattr(obj, key) for key in form.changed_data}
        DemoAccessAuditLog.objects.create(
            actor=request.user,
            action="ai_usage_limit_updated",
            changes={"module": obj.module, "before": before, "after": after},
        )


@admin.register(AIUsageEvent)
class AIUsageEventAdmin(SuperuserOnlyAdmin):
    list_display = ("request_timestamp", "user", "module", "provider", "model", "status", "processing_duration_ms", "error_code")
    list_filter = ("module", "status", "provider")
    search_fields = ("user__email", "error_code")
    readonly_fields = tuple(field.name for field in AIUsageEvent._meta.fields)
    date_hierarchy = "request_timestamp"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return bool(request.user.is_superuser and obj is None)


@admin.register(DemoAccessAuditLog)
class DemoAccessAuditLogAdmin(SuperuserOnlyAdmin):
    list_display = ("created_at", "actor", "action")
    readonly_fields = tuple(field.name for field in DemoAccessAuditLog._meta.fields)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return bool(request.user.is_superuser and obj is None)
