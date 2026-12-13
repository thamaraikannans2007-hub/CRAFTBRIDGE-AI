import secrets

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.demo import REVIEWER_DEMO_ACCOUNTS, reviewer_demo_window_is_open
from accounts.models import User


class Command(BaseCommand):
    help = "Provision the two least-privileged reviewer buyer accounts without displaying passwords."

    def handle(self, *args, **options):
        if not reviewer_demo_window_is_open():
            raise CommandError(
                "Reviewer accounts can be provisioned only during a configured active window. "
                "Set REVIEWER_DEMO_ENABLED=true and timezone-aware start/expiry values (maximum seven days)."
            )
        with transaction.atomic():
            existing = {}
            for demo_role, details in REVIEWER_DEMO_ACCOUNTS.items():
                matches = list(User.objects.filter(email__iexact=details["email"])[:2])
                if len(matches) > 1:
                    raise CommandError(f"Multiple account records match reviewer role '{demo_role}'. Resolve the email conflict manually.")
                if matches:
                    user = matches[0]
                    if not user.is_demo_account:
                        raise CommandError(f"The configured email for reviewer role '{demo_role}' belongs to a non-demo account. No accounts were changed.")
                    if (
                        user.role != User.Role.CUSTOMER
                        or not user.is_active
                        or user.is_staff
                        or user.is_superuser
                    ):
                        raise CommandError(f"Reviewer account '{demo_role}' is not an active, non-privileged buyer. No accounts were changed.")
                    existing[demo_role] = user

            created = []
            for demo_role, details in REVIEWER_DEMO_ACCOUNTS.items():
                if demo_role in existing:
                    continue
                names = details["name"].split()
                user = User.objects.create_user(
                    email=details["email"],
                    password=secrets.token_urlsafe(48),
                    first_name=names[0],
                    last_name=" ".join(names[1:]),
                    role=User.Role.CUSTOMER,
                    is_demo_account=True,
                    is_active=True,
                    is_staff=False,
                    is_superuser=False,
                )
                created.append(demo_role)

        if created:
            self.stdout.write(self.style.SUCCESS(
                f"Provisioned {len(created)} reviewer buyer account(s). Random passwords were stored but not displayed."
            ))
        else:
            self.stdout.write("Reviewer buyer accounts already exist; no passwords or account data were changed.")
