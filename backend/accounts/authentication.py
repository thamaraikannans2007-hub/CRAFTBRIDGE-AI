from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication

from .demo import reviewer_demo_window_is_open


class ReviewerAwareJWTAuthentication(JWTAuthentication):
    """Honor the configured reviewer window for every demo-account API request."""

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.is_demo_account and not reviewer_demo_window_is_open():
            raise AuthenticationFailed("Reviewer demo access is not currently available.")
        return user
