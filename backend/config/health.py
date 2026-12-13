import logging

from django.core.cache import cache
from django.db import DatabaseError, connection
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema


logger = logging.getLogger(__name__)


class HealthResponseSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=("ok", "unavailable"))


class HealthCheckView(APIView):
    """Readiness probe; returns no provider, database, or environment details."""

    authentication_classes = []
    permission_classes = [permissions.AllowAny]
    throttle_classes = []

    @extend_schema(responses={200: HealthResponseSerializer, 503: HealthResponseSerializer})
    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except DatabaseError:
            logger.warning("health_check_database_unavailable")
            return Response({"status": "unavailable"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        try:
            cache.set("health-check", "ok", timeout=5)
            if cache.get("health-check") != "ok":
                raise RuntimeError("Cache health check failed")
        except Exception:
            logger.warning("health_check_cache_unavailable")
            return Response({"status": "unavailable"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response({"status": "ok"})
