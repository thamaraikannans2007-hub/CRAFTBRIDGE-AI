"""Rate-limit logging without recording request data, addresses, or credentials."""

import logging

from rest_framework.throttling import ScopedRateThrottle


logger = logging.getLogger(__name__)


class LoggedScopedRateThrottle(ScopedRateThrottle):
    """DRF scoped throttling with minimal, privacy-preserving rejection logs."""

    def allow_request(self, request, view):
        allowed = super().allow_request(request, view)
        if not allowed:
            actor = "authenticated" if getattr(request.user, "is_authenticated", False) else "anonymous"
            logger.warning("api_rate_limit_exceeded scope=%s actor=%s", self.scope, actor)
        return allowed
