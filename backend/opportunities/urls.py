
from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet, OpportunityViewSet

router = DefaultRouter()
router.register("applications", ApplicationViewSet, basename="application")
router.register("", OpportunityViewSet, basename="opportunity")

urlpatterns = router.urls
