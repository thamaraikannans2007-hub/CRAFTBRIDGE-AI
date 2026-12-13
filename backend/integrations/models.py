from django.conf import settings
from django.db import models


class MarketplaceConnection(models.Model):
    class Marketplace(models.TextChoices):
        CRAFTBRIDGE = "craftbridge", "CraftBridge"
        INDIAHANDMADE = "indiahandmade", "Indiahandmade"
        MAKERS_INDIA = "makers_india", "Makers India"
        ONDC = "ondc", "ONDC"
        FLIPKART = "flipkart", "Flipkart"
        AMAZON = "amazon", "Amazon"

    class Status(models.TextChoices):
        NOT_CONNECTED = "not_connected", "Not connected"
        PENDING_APPROVAL = "pending_approval", "Pending approval"
        CONNECTED = "connected", "Connected"
        FAILED = "failed", "Failed"
        UNSUPPORTED = "unsupported", "Unsupported"

    artisan = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="marketplace_connections"
    )
    marketplace = models.CharField(max_length=24, choices=Marketplace.choices)
    status = models.CharField(max_length=24, choices=Status.choices, default=Status.NOT_CONNECTED)
    account_label = models.CharField(max_length=160, blank=True)
    connected_at = models.DateTimeField(null=True, blank=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["artisan", "marketplace"], name="marketplace_connection_once_per_artisan"),
        ]
        indexes = [models.Index(fields=["marketplace", "status"], name="marketplace_conn_status_idx")]


class MarketplaceListing(models.Model):
    class Status(models.TextChoices):
        NOT_CONNECTED = "not_connected", "Not connected"
        PENDING_APPROVAL = "pending_approval", "Pending approval"
        READY_TO_PUBLISH = "ready_to_publish", "Ready to publish"
        PUBLISHING = "publishing", "Publishing"
        PUBLISHED = "published", "Published"
        FAILED = "failed", "Failed"
        MANUAL_ACTION_REQUIRED = "manual_action_required", "Manual action required"
        UNSUPPORTED = "unsupported", "Unsupported"
        UNPUBLISHED = "unpublished", "Unpublished"

    product = models.ForeignKey("products.Product", on_delete=models.CASCADE, related_name="channel_listings")
    marketplace = models.CharField(max_length=24, choices=MarketplaceConnection.Marketplace.choices)
    external_listing_id = models.CharField(max_length=200, blank=True)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.NOT_CONNECTED)
    external_product_url = models.URLField(max_length=2048, blank=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    export_snapshot = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["product", "marketplace"], name="marketplace_listing_once_per_product"),
        ]
        indexes = [
            models.Index(fields=["marketplace", "status"], name="marketplace_listing_status_idx"),
            models.Index(fields=["product", "status"], name="product_channel_status_idx"),
        ]


class MarketplaceSyncLog(models.Model):
    class Action(models.TextChoices):
        PUBLISH = "publish", "Publish"
        UNPUBLISH = "unpublish", "Unpublish"
        EXPORT = "export", "Prepare manual export"
        SYNC_PRICE = "sync_price", "Sync price"
        SYNC_INVENTORY = "sync_inventory", "Sync inventory"
        RETRY = "retry", "Retry"

    class Result(models.TextChoices):
        SUCCEEDED = "succeeded", "Succeeded"
        FAILED = "failed", "Failed"
        MANUAL_ACTION_REQUIRED = "manual_action_required", "Manual action required"

    listing = models.ForeignKey(MarketplaceListing, on_delete=models.CASCADE, related_name="sync_logs")
    action = models.CharField(max_length=24, choices=Action.choices)
    result = models.CharField(max_length=32, choices=Result.choices)
    message = models.CharField(max_length=500, blank=True)
    details = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [models.Index(fields=["listing", "created_at"], name="marketplace_sync_log_idx")]
