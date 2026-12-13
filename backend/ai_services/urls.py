from django.urls import path
from .views import (
    AIJobDetailView,
    AIJobListView,
    GenerateProductDescriptionView,
    EstimateProductPriceView,
    HostedEnhanceProductImageView,
    GenerateVoiceProductListingView,
    GroqTranscribeVoiceProductView,
    TranscribeVoiceProductView,
    TranslateVoiceProductView,
    DemoAccessStatusView,
    DemoAccessAdminView,
)

urlpatterns = [
    path("transcribe/", GroqTranscribeVoiceProductView.as_view(), name="groq-voice-product-transcription"),
    path("transcribe-audio/", TranscribeVoiceProductView.as_view(), name="voice-product-transcription"),
    path("translate-to-english/", TranslateVoiceProductView.as_view(), name="voice-product-translation"),
    path("generate-listing/", GenerateVoiceProductListingView.as_view(), name="voice-product-listing"),
    path("enhance/", HostedEnhanceProductImageView.as_view(), name="hosted-image-enhancement"),
    path("generate-description/", GenerateProductDescriptionView.as_view(), name="generate-description"),
    path("estimate-price/", EstimateProductPriceView.as_view(), name="estimate-product-price"),
    path("demo/", DemoAccessStatusView.as_view(), name="ai-demo-status"),
    path("demo/admin/", DemoAccessAdminView.as_view(), name="ai-demo-admin"),
    path("jobs/", AIJobListView.as_view(), name="ai-jobs"),
    path("jobs/<int:pk>/", AIJobDetailView.as_view(), name="ai-job-detail"),
]
