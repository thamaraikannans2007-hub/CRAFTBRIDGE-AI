from abc import ABC, abstractmethod


class MarketplaceIntegrationUnavailable(RuntimeError):
    """Raised when an external publish operation has no authorized adapter."""


class BaseMarketplaceProvider(ABC):
    @abstractmethod
    def validate_product(self, product):
        """Return missing or invalid platform fields without inventing values."""

    @abstractmethod
    def transform_product(self, product, image_urls):
        """Map known CraftBridge fields to a destination export representation."""

    def connect(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("Seller account connection is not configured.")

    def publish_product(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("No authorized external publishing adapter is configured.")

    def update_product(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("No authorized external listing update adapter is configured.")

    def unpublish_product(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("No authorized external unpublish adapter is configured.")

    def get_listing_status(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("External listing status is unavailable without an authorized API.")

    def sync_inventory(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("External inventory sync is unavailable without an authorized API.")

    def sync_price(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable("External price sync is unavailable without an authorized API.")
