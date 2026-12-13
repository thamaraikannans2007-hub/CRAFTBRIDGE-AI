from django.urls import path

from .views import MarketplaceListingListView, MarketplaceManualExportView, MarketplaceOverviewView

urlpatterns = [
    path("marketplaces/", MarketplaceOverviewView.as_view(), name="marketplace-integration-overview"),
    path("listings/", MarketplaceListingListView.as_view(), name="marketplace-integration-listings"),
    path("marketplaces/<slug:marketplace>/export/", MarketplaceManualExportView.as_view(), name="marketplace-manual-export"),
]
