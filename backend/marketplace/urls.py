from django.urls import path

from .views import MarketplaceCategoryListView, MarketplaceProductDetailView, MarketplaceProductListView

urlpatterns = [
    path("products/", MarketplaceProductListView.as_view(), name="marketplace-products"),
    path("products/<int:pk>/", MarketplaceProductDetailView.as_view(), name="marketplace-product-detail"),
    path("categories/", MarketplaceCategoryListView.as_view(), name="marketplace-categories"),
]
