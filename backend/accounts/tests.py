import os
from unittest.mock import patch

from django.core.exceptions import ImproperlyConfigured
from django.core.cache import cache
from django.db import DatabaseError
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User
from config.settings import database_config
from config.throttles import LoggedScopedRateThrottle


class CorsPreflightTests(APITestCase):
    @override_settings(CORS_ALLOWED_ORIGINS=["https://craftbridge-ai.vercel.app"])
    def test_voice_transcription_preflight_allows_idempotency_header(self):
        origin = "https://craftbridge-ai.vercel.app"
        response = self.client.options(
            "/api/ai/transcribe/",
            HTTP_ORIGIN=origin,
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
            HTTP_ACCESS_CONTROL_REQUEST_HEADERS="authorization,content-type,idempotency-key",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response["Access-Control-Allow-Origin"], origin)
        self.assertIn("idempotency-key", response["Access-Control-Allow-Headers"].lower())

    def test_cors_middleware_precedes_common_middleware(self):
        from django.conf import settings

        middleware = settings.MIDDLEWARE
        self.assertLess(
            middleware.index("corsheaders.middleware.CorsMiddleware"),
            middleware.index("django.middleware.common.CommonMiddleware"),
        )


class AccountAPITests(APITestCase):
    def test_register_login_refresh_and_logout(self):
        registration = self.client.post("/api/accounts/register/", {
            "email": "artisan@example.com",
            "password": "StrongPassphrase!274",
            "first_name": "Anaya",
            "role": "artisan",
        }, format="json")
        self.assertEqual(registration.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="artisan@example.com", role="artisan").exists())

        login = self.client.post("/api/accounts/login/", {
            "email": "ARTISAN@EXAMPLE.COM", "password": "StrongPassphrase!274",
        }, format="json")
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertEqual(login.data["user"]["role"], "artisan")
        access, refresh = login.data["access"], login.data["refresh"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(self.client.get("/api/accounts/me/").status_code, status.HTTP_200_OK)
        self.assertEqual(self.client.post("/api/accounts/logout/", {"refresh": refresh}, format="json").status_code, status.HTTP_205_RESET_CONTENT)
        self.assertEqual(self.client.post("/api/accounts/refresh/", {"refresh": refresh}, format="json").status_code, status.HTTP_401_UNAUTHORIZED)

    def test_private_profile_requires_authentication(self):
        self.assertEqual(self.client.get("/api/accounts/me/").status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_is_rate_limited_and_returns_retry_after(self):
        cache.clear()
        try:
            payload = {"email": "nobody@example.com", "password": "invalid"}
            with patch.dict(LoggedScopedRateThrottle.THROTTLE_RATES, {"login": "1/hour"}):
                first = self.client.post("/api/accounts/login/", payload, format="json")
                second = self.client.post("/api/accounts/login/", payload, format="json")
            self.assertEqual(first.status_code, status.HTTP_401_UNAUTHORIZED)
            self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
            self.assertIn("Retry-After", second)
        finally:
            cache.clear()


class SupabaseDatabaseConfigurationTests(APITestCase):
    def test_session_pooler_defaults_to_nonpersistent_connections(self):
        env = {
            "SUPABASE_DB_URL": "postgresql://postgres.project:password@aws-0-region.pooler.supabase.com:5432/postgres",
            "SUPABASE_DB_POOL_MODE": "session",
        }
        with patch.dict(os.environ, env, clear=True):
            config = database_config()["default"]
        self.assertEqual(config["CONN_MAX_AGE"], 0)
        self.assertFalse(config["CONN_HEALTH_CHECKS"])

    def test_transaction_pooler_disables_persistent_connections_and_prepared_statements(self):
        env = {
            "SUPABASE_DB_URL": "postgresql://postgres.project:encoded%40password@aws-0-region.pooler.supabase.com:6543/postgres",
            "SUPABASE_DB_POOL_MODE": "transaction",
        }
        with patch.dict(os.environ, env):
            config = database_config()["default"]
        self.assertEqual(config["ENGINE"], "django.db.backends.postgresql")
        self.assertEqual(config["PASSWORD"], "encoded@password")
        self.assertEqual(config["CONN_MAX_AGE"], 0)
        self.assertIsNone(config["OPTIONS"]["prepare_threshold"])
        self.assertEqual(config["OPTIONS"]["sslmode"], "require")

    def test_session_pooler_accepts_bounded_persistent_connections(self):
        env = {
            "SUPABASE_DB_URL": "postgresql://postgres.project:password@aws-0-region.pooler.supabase.com:5432/postgres",
            "SUPABASE_DB_POOL_MODE": "session",
            "DB_CONN_MAX_AGE": "45",
        }
        with patch.dict(os.environ, env):
            config = database_config()["default"]
        self.assertEqual(config["CONN_MAX_AGE"], 45)
        self.assertTrue(config["CONN_HEALTH_CHECKS"])

    def test_unknown_supabase_pool_mode_is_rejected(self):
        env = {
            "SUPABASE_DB_URL": "postgresql://postgres.project:password@aws-0-region.pooler.supabase.com:5432/postgres",
            "SUPABASE_DB_POOL_MODE": "unknown",
        }
        with patch.dict(os.environ, env):
            with self.assertRaises(ImproperlyConfigured):
                database_config()


class HealthCheckTests(APITestCase):
    def test_health_endpoint_reports_ready_without_leaking_configuration(self):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"status": "ok"})

    @patch("config.health.connection.cursor", side_effect=DatabaseError("private database details"))
    def test_health_endpoint_returns_generic_unavailable_response(self, _cursor):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data, {"status": "unavailable"})
        self.assertNotIn("private database details", str(response.data))

    @patch("config.health.cache.set", side_effect=OSError("private cache details"))
    def test_health_endpoint_fails_closed_when_cache_is_unavailable(self, _set):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data, {"status": "unavailable"})
        self.assertNotIn("private cache details", str(response.data))
