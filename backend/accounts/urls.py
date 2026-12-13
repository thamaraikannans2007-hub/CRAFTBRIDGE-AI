from django.urls import path
from .views import LoginView, LogoutView, MeView, RefreshView, RegisterView, ReviewerDemoAccessView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("reviewer-demo/", ReviewerDemoAccessView.as_view(), name="reviewer-demo-access"),
    path("refresh/", RefreshView.as_view(), name="token-refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
]
