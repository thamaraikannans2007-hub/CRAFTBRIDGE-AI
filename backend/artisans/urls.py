from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ArtisanProfileViewSet, MyArtisanProfileView

router = DefaultRouter()
router.register("", ArtisanProfileViewSet, basename="artisan")

urlpatterns = [
    path("profile/", MyArtisanProfileView.as_view(), name="my-artisan-profile"),
    path("", include(router.urls)),
]
