from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from django.views.generic import RedirectView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from .health import HealthCheckView

urlpatterns = [
    path("", RedirectView.as_view(url="/api/docs/", permanent=False), name="api-root"),
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/health/", HealthCheckView.as_view(), name="health-check"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="api-docs"),
    path("api/accounts/", include("accounts.urls")),
    path("api/artisans/", include("artisans.urls")),
    path("api/products/", include("products.urls")),
    path("api/commerce/", include("commerce.urls")),
    path("api/marketplace/", include("marketplace.urls")),
    path("api/integrations/", include("integrations.urls")),
    path("api/opportunities/", include("opportunities.urls")),
    path("api/enquiries/", include("enquiries.urls")),
    path("api/ai/", include("ai_services.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
