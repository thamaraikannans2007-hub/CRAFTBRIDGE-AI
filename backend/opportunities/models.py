from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q
from decimal import Decimal


class Opportunity(models.Model):
    class WorkType(models.TextChoices):
        COMMISSION = "commission", "Commission"
        CONTRACT = "contract", "Contract"
        PART_TIME = "part_time", "Part time"
        FULL_TIME = "full_time", "Full time"

    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="opportunities")
    title = models.CharField(max_length=160)
    description = models.TextField()
    craft = models.CharField(max_length=120, blank=True)
    location = models.CharField(max_length=255, blank=True)
    work_type = models.CharField(max_length=16, choices=WorkType.choices, default=WorkType.COMMISSION)
    budget_inr = models.DecimalField(max_digits=11, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(Decimal("0.01"))])
    positions = models.PositiveSmallIntegerField(default=1)
    application_deadline = models.DateField(null=True, blank=True)
    is_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "id"]
        indexes = [models.Index(fields=["is_open", "work_type", "created_at"], name="opportunity_open_type_idx")]
        constraints = [
            models.CheckConstraint(condition=Q(positions__gte=1), name="opportunity_positions_gte_one"),
            models.CheckConstraint(condition=Q(budget_inr__isnull=True) | Q(budget_inr__gt=0), name="opportunity_budget_gt_zero"),
        ]

    def __str__(self) -> str:
        return self.title


class Application(models.Model):
    class Status(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        IN_REVIEW = "in_review", "In review"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        WITHDRAWN = "withdrawn", "Withdrawn"

    opportunity = models.ForeignKey(Opportunity, on_delete=models.CASCADE, related_name="applications")
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="opportunity_applications")
    message = models.TextField(blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.SUBMITTED)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "id"]
        indexes = [models.Index(fields=["applicant", "created_at"], name="app_applicant_created_idx")]
        constraints = [
            models.UniqueConstraint(fields=["opportunity", "applicant"], name="unique_opportunity_applicant"),
            models.CheckConstraint(condition=Q(status__in=["submitted", "in_review", "accepted", "rejected", "withdrawn"]), name="application_valid_status"),
        ]

    def __str__(self) -> str:
        return f"{self.applicant_id} → {self.opportunity_id} ({self.status})"
