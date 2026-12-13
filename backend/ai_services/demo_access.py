"""Persistent demo-access checks, usage admission, and privacy-safe request logging."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone as dt_timezone
import hashlib
import hmac
import re
import time

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.throttling import AnonRateThrottle

from .models import AIUsageEvent, AIUsageLimit, DemoAccessConfiguration


class DemoAccessError(Exception):
    def __init__(self, code: str, message: str, http_status: int = 403):
        super().__init__(message)
        self.code = code
        self.message = message
        self.http_status = http_status


def _configured_timestamp(value: str) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError("Demo timestamps must be valid ISO-8601 values with a timezone.") from None
    if timezone.is_naive(parsed):
        raise ValueError("Demo timestamps must include a UTC offset or Z suffix.")
    return parsed.astimezone(dt_timezone.utc)


def _initial_demo_times(now: datetime) -> tuple[datetime, datetime]:
    start_at = _configured_timestamp(settings.DEMO_ACCESS_START_AT)
    expires_at = _configured_timestamp(settings.DEMO_ACCESS_EXPIRES_AT)
    duration = timedelta(days=settings.DEMO_ACCESS_DURATION_DAYS)
    if start_at and expires_at:
        if expires_at <= start_at:
            raise ValueError("DEMO_ACCESS_EXPIRES_AT must be later than DEMO_ACCESS_START_AT.")
        return start_at, expires_at
    if start_at:
        return start_at, start_at + duration
    if expires_at:
        return expires_at - duration, expires_at
    return now, now + duration


def _config_defaults(now: datetime) -> dict:
    starts_at, expires_at = _initial_demo_times(now)
    return {
        "enabled": settings.DEMO_MODE_ENABLED,
        "ai_enabled": settings.DEMO_AI_ENABLED,
        "duration_days": settings.DEMO_ACCESS_DURATION_DAYS,
        "starts_at": starts_at,
        "expires_at": expires_at,
        "initialized_at": now,
        "global_requests_per_hour": settings.AI_USAGE_GLOBAL_REQUESTS_PER_HOUR,
        "global_max_concurrent": settings.AI_USAGE_GLOBAL_MAX_CONCURRENT,
    }


def get_demo_configuration(*, initialize: bool = False, lock: bool = False) -> DemoAccessConfiguration | None:
    """Read the singleton, initializing it once only when explicitly requested."""
    try:
        config = DemoAccessConfiguration.objects.get(pk=1)
    except DemoAccessConfiguration.DoesNotExist:
        if not initialize:
            return None
        now = timezone.now()
        with transaction.atomic():
            config, _ = DemoAccessConfiguration.objects.get_or_create(pk=1, defaults=_config_defaults(now))
    if initialize and (config.starts_at is None or config.expires_at is None):
        now = timezone.now()
        starts_at, expires_at = _initial_demo_times(now)
        with transaction.atomic():
            if lock:
                config = DemoAccessConfiguration.objects.select_for_update().get(pk=1)
            if config.starts_at is None or config.expires_at is None:
                config.starts_at = starts_at
                config.expires_at = expires_at
                config.initialized_at = config.initialized_at or now
                config.save(update_fields=["starts_at", "expires_at", "initialized_at", "updated_at"])
    if lock:
        return DemoAccessConfiguration.objects.select_for_update().get(pk=1)
    return config


def _access_state(config: DemoAccessConfiguration | None, *, now=None) -> dict:
    now = now or timezone.now()
    if config is None:
        return {
            "initialized": False,
            "enabled": settings.DEMO_MODE_ENABLED,
            "ai_enabled": settings.DEMO_AI_ENABLED,
            "starts_at": None,
            "expires_at": None,
            "expired": False,
            "not_started": False,
            "remaining_seconds": None,
        }
    expires_at = config.expires_at
    starts_at = config.starts_at
    expired = bool(expires_at and now >= expires_at)
    not_started = bool(starts_at and now < starts_at)
    remaining_seconds = max(0, int((expires_at - now).total_seconds())) if expires_at else None
    return {
        "initialized": bool(starts_at and expires_at),
        "enabled": config.enabled,
        "ai_enabled": config.ai_enabled,
        "starts_at": starts_at,
        "expires_at": expires_at,
        "expired": expired,
        "not_started": not_started,
        "remaining_seconds": remaining_seconds,
    }


def public_demo_status() -> dict:
    config = get_demo_configuration(initialize=False)
    return _access_state(config)


def assert_demo_access(*, module: str, config=None, now=None) -> DemoAccessConfiguration:
    config = config or get_demo_configuration(initialize=True)
    state = _access_state(config, now=now)
    if not state["enabled"] or not state["ai_enabled"]:
        raise DemoAccessError("DEMO_ACCESS_DISABLED", "AI features are temporarily disabled by the administrator.")
    if state["not_started"]:
        raise DemoAccessError("DEMO_ACCESS_NOT_STARTED", "The temporary AI demonstration period has not started yet.")
    if state["expired"]:
        raise DemoAccessError("DEMO_ACCESS_EXPIRED", "The temporary AI demonstration period has ended.")
    if not state["initialized"]:
        raise DemoAccessError("DEMO_ACCESS_NOT_INITIALIZED", "AI demonstration access is not configured.", 503)
    return config


def _hashed_ip(request) -> str:
    if request is None:
        return ""
    identifier = AnonRateThrottle().get_ident(request) or ""
    if not identifier:
        return ""
    return hmac.new(settings.SECRET_KEY.encode(), identifier.encode(), hashlib.sha256).hexdigest()


def _request_key_hash(request, user, module: str) -> str | None:
    if request is None:
        return None
    key = request.headers.get("Idempotency-Key", "").strip()
    if not key:
        return None
    if len(key) > 128 or not re.fullmatch(r"[A-Za-z0-9._:-]+", key):
        raise DemoAccessError("INVALID_IDEMPOTENCY_KEY", "The request idempotency key is invalid.", 400)
    identity = f"{user.pk}:{module}:{key}".encode()
    return hmac.new(settings.SECRET_KEY.encode(), identity, hashlib.sha256).hexdigest()


def ensure_default_module_limits() -> None:
    for module, (per_user, per_ip, concurrent) in settings.AI_USAGE_DEFAULT_LIMITS.items():
        AIUsageLimit.objects.get_or_create(
            module=module,
            defaults={
                "per_user_per_hour": per_user,
                "per_ip_per_hour": per_ip,
                "max_concurrent": concurrent,
            },
        )


class AIUsageRun:
    """Atomically admit and record one request without storing submitted content."""

    HOUR = timedelta(hours=1)
    MAX_PROCESSING_LEASE = timedelta(minutes=15)

    def __init__(self, event: AIUsageEvent):
        self.event = event
        self._started_monotonic = time.monotonic()

    @classmethod
    def begin(cls, *, request, user, module: str, provider: str, model: str = "") -> "AIUsageRun":
        ip_hash = _hashed_ip(request)
        key_hash = _request_key_hash(request, user, module)

        # Commit the one-time timer initialization independently of admission.
        # A denied pre-start/expired request must not roll the timer row back.
        get_demo_configuration(initialize=True)
        now = timezone.now()

        with transaction.atomic():
            config = get_demo_configuration(initialize=True, lock=True)
            assert_demo_access(module=module, config=config, now=now)
            ensure_default_module_limits()
            limits = AIUsageLimit.objects.select_for_update().get(module=module)

            AIUsageEvent.objects.filter(
                status=AIUsageEvent.Status.PROCESSING,
                request_timestamp__lt=now - cls.MAX_PROCESSING_LEASE,
            ).update(
                status=AIUsageEvent.Status.FAILED,
                error_code="request_lease_expired",
                finished_at=now,
                processing_duration_ms=None,
            )

            window = now - cls.HOUR
            charged = AIUsageEvent.objects.filter(request_timestamp__gte=window).exclude(
                status=AIUsageEvent.Status.REJECTED
            )
            module_charged = charged.filter(module=module)
            if charged.count() >= config.global_requests_per_hour:
                raise DemoAccessError("AI_GLOBAL_LIMIT_REACHED", "The demonstration has reached its current AI request limit. Try again later.", 429)
            if module_charged.filter(user=user).count() >= limits.per_user_per_hour:
                raise DemoAccessError("AI_USER_LIMIT_REACHED", "You have reached this AI feature's hourly limit. Try again later.", 429)
            if ip_hash and module_charged.filter(ip_hash=ip_hash).count() >= limits.per_ip_per_hour:
                raise DemoAccessError("AI_IP_LIMIT_REACHED", "This network has reached this AI feature's hourly limit. Try again later.", 429)
            if charged.filter(status=AIUsageEvent.Status.PROCESSING).count() >= config.global_max_concurrent:
                raise DemoAccessError("AI_CONCURRENCY_LIMIT_REACHED", "CraftBridge is processing the maximum number of AI requests. Try again shortly.", 429)
            if module_charged.filter(status=AIUsageEvent.Status.PROCESSING).count() >= limits.max_concurrent:
                raise DemoAccessError("AI_MODULE_CONCURRENCY_LIMIT_REACHED", "This AI feature is busy. Try again shortly.", 429)

            if key_hash and AIUsageEvent.objects.filter(
                user=user,
                module=module,
                request_key_hash=key_hash,
                request_timestamp__gte=now - timedelta(hours=24),
            ).exists():
                raise DemoAccessError("AI_DUPLICATE_REQUEST", "This request was already received. Start a new action to try again.", 409)

            event = AIUsageEvent.objects.create(
                user=user,
                module=module,
                provider=provider[:60],
                model=model[:120],
                request_timestamp=now,
                started_at=now,
                status=AIUsageEvent.Status.PROCESSING,
                ip_hash=ip_hash,
                request_key_hash=key_hash,
            )
        return cls(event)

    def finish(self, *, success: bool, error_code: str = "", job=None) -> None:
        event = self.event
        if job is not None:
            event.ai_job = job
        event.status = AIUsageEvent.Status.SUCCEEDED if success else AIUsageEvent.Status.FAILED
        event.error_code = error_code[:60]
        event.finished_at = timezone.now()
        event.processing_duration_ms = max(0, int((time.monotonic() - self._started_monotonic) * 1000))
        fields = ["status", "error_code", "finished_at", "processing_duration_ms"]
        if job is not None:
            fields.append("ai_job")
        event.save(update_fields=fields)

    def keep_processing(self, *, job) -> None:
        self.event.ai_job = job
        self.event.save(update_fields=["ai_job"])


def finish_usage_for_job(job) -> None:
    """Close the admitted enhancement event once the asynchronous job is final."""
    try:
        event = job.usage_event
    except AIUsageEvent.DoesNotExist:
        return
    if event.status != AIUsageEvent.Status.PROCESSING:
        return
    event.status = (
        AIUsageEvent.Status.SUCCEEDED
        if job.status == job.Status.SUCCEEDED
        else AIUsageEvent.Status.FAILED
    )
    event.error_code = job.error_code[:60]
    event.finished_at = timezone.now()
    if event.processing_duration_ms is None:
        event.processing_duration_ms = max(0, int((event.finished_at - event.started_at).total_seconds() * 1000))
    event.save(update_fields=["status", "error_code", "finished_at", "processing_duration_ms"])
