from datetime import timedelta
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command, CommandError
from django.test import override_settings
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

from config.throttles import LoggedScopedRateThrottle
from .demo import REVIEWER_DEMO_ACCOUNTS, reviewer_demo_window_is_open
from .models import User


class ReviewerDemoAccessTests(APITestCase):
    def setUp(self):
        self.start = timezone.now() - timedelta(minutes=1)
        self.expires = timezone.now() + timedelta(days=7)
        self.demo_users = {
            role: User.objects.create_user(
                email=details["email"], password="unusable-reviewer-password",
                first_name=details["name"], role=User.Role.CUSTOMER, is_demo_account=True,
            )
            for role, details in REVIEWER_DEMO_ACCOUNTS.items()
        }

    def window_settings(self, **updates):
        values = {
            "REVIEWER_DEMO_ENABLED": True,
            "REVIEWER_DEMO_START_AT": self.start,
            "REVIEWER_DEMO_EXPIRES_AT": self.expires,
        }
        values.update(updates)
        return override_settings(**values)

    def test_status_is_disabled_by_default(self):
        with self.window_settings(REVIEWER_DEMO_ENABLED=False):
            response = self.client.get("/api/accounts/reviewer-demo/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["enabled"])
        self.assertEqual(
            {account["email"] for account in response.data["accounts"]},
            {"reviewer.buyer@craftbridge.demo", "reviewer.auction@craftbridge.demo"},
        )

    def test_enabled_window_requires_both_provisioned_nonprivileged_buyer_accounts(self):
        with self.window_settings():
            self.assertTrue(self.client.get("/api/accounts/reviewer-demo/").data["enabled"])
            self.demo_users["auction_buyer"].is_active = False
            self.demo_users["auction_buyer"].save(update_fields=["is_active"])
            self.assertFalse(self.client.get("/api/accounts/reviewer-demo/").data["enabled"])

    def test_each_reviewer_card_logs_into_its_server_side_demo_account(self):
        with self.window_settings():
            for role, account in REVIEWER_DEMO_ACCOUNTS.items():
                response = self.client.post("/api/accounts/reviewer-demo/", {"demo_role": role}, format="json")
                self.assertEqual(response.status_code, status.HTTP_200_OK)
                self.assertEqual(response.data["user"]["email"], account["email"])
                self.assertTrue(response.data["user"]["is_demo_account"])
                self.assertNotIn("password", response.data["user"])
                self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
                profile = self.client.get("/api/accounts/me/")
                self.assertEqual(profile.status_code, status.HTTP_200_OK)
                self.assertTrue(profile.data["is_demo_account"])

    def test_disabled_or_expired_window_fails_closed_for_login_and_existing_jwt(self):
        from rest_framework_simplejwt.tokens import RefreshToken

        token = str(RefreshToken.for_user(self.demo_users["buyer"]).access_token)
        for window_settings in (
            {"REVIEWER_DEMO_ENABLED": False},
            {"REVIEWER_DEMO_EXPIRES_AT": timezone.now() - timedelta(seconds=1)},
        ):
            demo_client = APIClient()
            with self.window_settings(**window_settings):
                self.assertFalse(reviewer_demo_window_is_open())
                denied = demo_client.post("/api/accounts/reviewer-demo/", {"demo_role": "buyer"}, format="json")
                self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)
                demo_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
                denied_profile = demo_client.get("/api/accounts/me/")
                self.assertEqual(denied_profile.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_demo_accounts_cannot_edit_profile(self):
        with self.window_settings():
            from rest_framework_simplejwt.tokens import RefreshToken
            token = str(RefreshToken.for_user(self.demo_users["buyer"]).access_token)
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
            response = self.client.patch("/api/accounts/me/", {"first_name": "Changed"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.demo_users["buyer"].refresh_from_db()
        self.assertEqual(self.demo_users["buyer"].first_name, "Buyer demo")

    def test_login_is_rate_limited(self):
        from django.core.cache import cache
        cache.clear()
        try:
            with self.window_settings(), patch.dict(LoggedScopedRateThrottle.THROTTLE_RATES, {"reviewer_demo_login": "1/hour"}):
                first = self.client.post("/api/accounts/reviewer-demo/", {"demo_role": "buyer"}, format="json")
                second = self.client.post("/api/accounts/reviewer-demo/", {"demo_role": "buyer"}, format="json")
            self.assertEqual(first.status_code, status.HTTP_200_OK)
            self.assertEqual(second.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        finally:
            cache.clear()


class ReviewerDemoProvisioningCommandTests(APITestCase):
    def test_command_refuses_to_create_accounts_when_the_access_window_is_closed(self):
        with override_settings(REVIEWER_DEMO_ENABLED=False), self.assertRaises(CommandError):
            call_command("provision_reviewer_accounts", stdout=StringIO())
        self.assertFalse(User.objects.filter(is_demo_account=True).exists())

    def test_command_creates_only_nonprivileged_demo_buyers_and_is_idempotent(self):
        first_output, second_output = StringIO(), StringIO()
        now = timezone.now()
        with override_settings(
            REVIEWER_DEMO_ENABLED=True,
            REVIEWER_DEMO_START_AT=now - timedelta(minutes=1),
            REVIEWER_DEMO_EXPIRES_AT=now + timedelta(days=7),
        ):
            call_command("provision_reviewer_accounts", stdout=first_output)
            call_command("provision_reviewer_accounts", stdout=second_output)
        self.assertEqual(User.objects.filter(is_demo_account=True).count(), 2)
        self.assertTrue(all(user.role == User.Role.CUSTOMER and not user.is_staff and not user.is_superuser for user in User.objects.filter(is_demo_account=True)))
        self.assertIn("already exist", second_output.getvalue())
        self.assertNotIn("password=", first_output.getvalue().lower())

    def test_command_refuses_to_take_over_existing_non_demo_user(self):
        existing_email = REVIEWER_DEMO_ACCOUNTS["buyer"]["email"]
        User.objects.create_user(existing_email, "normal-account-password", role=User.Role.CUSTOMER)
        now = timezone.now()
        with override_settings(
            REVIEWER_DEMO_ENABLED=True,
            REVIEWER_DEMO_START_AT=now - timedelta(minutes=1),
            REVIEWER_DEMO_EXPIRES_AT=now + timedelta(days=7),
        ), self.assertRaises(CommandError):
            call_command("provision_reviewer_accounts", stdout=StringIO())
        self.assertEqual(User.objects.filter(email__iexact=existing_email).count(), 1)
        self.assertEqual(User.objects.filter(is_demo_account=True).count(), 0)
