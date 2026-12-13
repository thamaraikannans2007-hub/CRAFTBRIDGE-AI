from django.conf import settings
from django.db import models
from django.db.models import F, Q

from products.models import Product


class Enquiry(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "New"
        READ = "read", "Read"
        REPLIED = "replied", "Replied"
        CLOSED = "closed", "Closed"

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_enquiries")
    artisan = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="received_enquiries")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, related_name="enquiries", null=True, blank=True)
    subject = models.CharField(max_length=160, blank=True)
    message = models.TextField()
    response = models.TextField(blank=True)
    status = models.CharField(max_length=8, choices=Status.choices, default=Status.NEW)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    responded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-updated_at", "id"]
        indexes = [models.Index(fields=["artisan", "status", "created_at"], name="enquiry_inbox_status_idx")]
        constraints = [
            models.CheckConstraint(condition=~Q(customer=F("artisan")), name="enquiry_participants_differ"),
            models.CheckConstraint(condition=Q(status__in=["new", "read", "replied", "closed"]), name="enquiry_valid_status"),
        ]

    def __str__(self) -> str:
        return self.subject or f"Enquiry {self.pk}"
