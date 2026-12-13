from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ProductEnhancedImageDownloadView,
    ProductImageUploadView,
    ProductImageVariantView,
    ProductViewSet,
)

router = DefaultRouter()
router.register("", ProductViewSet, basename="product")

urlpatterns = [
    path("<int:product_id>/images/", ProductImageUploadView.as_view(), name="product-image-upload"),
    path("images/<int:image_id>/selection/", ProductImageVariantView.as_view(), name="product-image-selection"),
    path("images/<int:image_id>/enhanced/download/", ProductEnhancedImageDownloadView.as_view(), name="product-image-enhanced-download"),
    path("", include(router.urls)),
]
