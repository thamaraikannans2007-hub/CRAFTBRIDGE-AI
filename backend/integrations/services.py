from django.db import transaction
from django.utils import timezone

from .models import MarketplaceListing, MarketplaceSyncLog


def record_craftbridge_publish(product, public_url: str) -> None:
    with transaction.atomic():
        listing, created = MarketplaceListing.objects.select_for_update().get_or_create(
            product=product,
            marketplace="craftbridge",
            defaults={
                "status": MarketplaceListing.Status.PUBLISHED,
                "external_product_url": public_url,
                "last_synced_at": timezone.now(),
            },
        )
        was_published = not created and listing.status == MarketplaceListing.Status.PUBLISHED
        listing.status = MarketplaceListing.Status.PUBLISHED
        listing.external_product_url = public_url
        listing.last_synced_at = timezone.now()
        listing.error_message = ""
        listing.save(update_fields=["status", "external_product_url", "last_synced_at", "error_message", "updated_at"])
        if not was_published:
            MarketplaceSyncLog.objects.create(
                listing=listing,
                action=MarketplaceSyncLog.Action.PUBLISH,
                result=MarketplaceSyncLog.Result.SUCCEEDED,
                message="Product was published to the CraftBridge marketplace.",
            )


def record_craftbridge_unpublish(product) -> None:
    listing = MarketplaceListing.objects.filter(product=product, marketplace="craftbridge").first()
    if listing is None or listing.status == MarketplaceListing.Status.UNPUBLISHED:
        return
    listing.status = MarketplaceListing.Status.UNPUBLISHED
    listing.save(update_fields=["status", "updated_at"])
    MarketplaceSyncLog.objects.create(
        listing=listing,
        action=MarketplaceSyncLog.Action.UNPUBLISH,
        result=MarketplaceSyncLog.Result.SUCCEEDED,
        message="Product was unpublished from the CraftBridge marketplace.",
    )
