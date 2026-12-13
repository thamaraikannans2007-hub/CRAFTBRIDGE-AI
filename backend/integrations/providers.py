from .base import BaseMarketplaceProvider, MarketplaceIntegrationUnavailable


class ManualExportProvider(BaseMarketplaceProvider):
    """Prepare known product fields for an artisan to enter in a seller portal."""

    def __init__(self, definition):
        self.definition = definition

    def validate_product(self, product):
        missing = []
        if not product.title.strip():
            missing.append("title")
        if not product.description.strip():
            missing.append("description")
        if not product.category_id:
            missing.append("category")
        if product.price <= 0:
            missing.append("selling_price")
        if product.stock_quantity < 1:
            missing.append("available_quantity")
        return missing

    def transform_product(self, product, image_urls):
        return {
            "product_id": product.pk,
            "title": product.title,
            "description": product.description,
            "category": product.category.name if product.category_id else None,
            "selling_price": str(product.price),
            "currency": "INR",
            "available_quantity": product.stock_quantity,
            "images": list(image_urls),
            "tags": product.tags,
            "keywords": product.keywords,
        }

    def publish_product(self, *args, **kwargs):
        raise MarketplaceIntegrationUnavailable(
            f"{self.definition.name} requires seller-portal action; no authorized API call was made."
        )


class MarketplaceProviderFactory:
    def __init__(self, definitions):
        self.definitions = definitions

    def get(self, marketplace):
        definition = self.definitions.get(marketplace)
        if definition is None or definition.integration_mode != "manual_export":
            raise MarketplaceIntegrationUnavailable("No external marketplace adapter is registered for this destination.")
        return ManualExportProvider(definition)
