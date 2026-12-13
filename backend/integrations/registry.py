from dataclasses import dataclass

from .providers import MarketplaceProviderFactory


@dataclass(frozen=True)
class MarketplaceDefinition:
    key: str
    name: str
    integration_mode: str
    seller_portal_url: str
    documentation_url: str
    status_note: str
    default_product_status: str


CHANNELS = (
    MarketplaceDefinition(
        "craftbridge", "CraftBridge", "native", "/api/marketplace/products/",
        "/api/docs/", "Published through CraftBridge's authenticated product API.", "ready_to_publish",
    ),
    MarketplaceDefinition(
        "indiahandmade", "Indiahandmade", "manual_export",
        "https://www.indiahandmade.com/marketplace/account/login/",
        "https://www.indiahandmade.com/terms-of-use-seller",
        "Complete Indiahandmade seller onboarding, then upload the prepared product details manually.",
        "manual_action_required",
    ),
    MarketplaceDefinition(
        "makers_india", "Makers India", "manual_export", "https://makersindia.in/",
        "https://makersindia.in/seller-handbook/getting-started/about-makers-india-marketplace/",
        "Seller onboarding is available; no authorized product publishing API was verified for this project.",
        "manual_action_required",
    ),
    MarketplaceDefinition(
        "ondc", "ONDC", "manual_export",
        "https://www.ondc.org/pages/seller-network-participants.html",
        "https://resources.ondc.org/tech-resources",
        "ONDC seller-network participant onboarding, technical integration, and compliance are required.",
        "manual_action_required",
    ),
    MarketplaceDefinition(
        "flipkart", "Flipkart", "manual_export", "https://seller.flipkart.com/",
        "https://flipkart.github.io/fk-api-platform-docs/docs/intro",
        "Official seller APIs exist, but this application has no approved seller-authorized integration credentials.",
        "not_connected",
    ),
    MarketplaceDefinition(
        "amazon", "Amazon", "manual_export", "https://sell.amazon.in/",
        "https://developer-docs.amazon.com/sp-api/docs/onboarding-overview",
        "SP-API requires developer onboarding, application approval where applicable, and seller authorization.",
        "not_connected",
    ),
)

CHANNEL_BY_KEY = {channel.key: channel for channel in CHANNELS}

provider_factory = MarketplaceProviderFactory(CHANNEL_BY_KEY)
