from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from drf_spectacular.utils import extend_schema
from django.conf import settings

from config.throttles import LoggedScopedRateThrottle
from .demo import REVIEWER_DEMO_ACCOUNTS, reviewer_demo_window_is_open
from .models import User
from .serializers import (
    EmailTokenObtainPairSerializer, LogoutSerializer, RegistrationSerializer,
    ReviewerDemoAvailabilitySerializer, ReviewerDemoLoginSerializer,
    ReviewerDemoSessionSerializer, UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegistrationSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "registration"


class LoginView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "login"


class ReviewerDemoAccessView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [LoggedScopedRateThrottle]

    def get_throttles(self):
        self.throttle_scope = "reviewer_demo_status" if self.request.method == "GET" else "reviewer_demo_login"
        return super().get_throttles()

    @extend_schema(responses={200: ReviewerDemoAvailabilitySerializer})
    def get(self, request):
        users = {
            user.email: user
            for user in User.objects.filter(email__in=[entry["email"] for entry in REVIEWER_DEMO_ACCOUNTS.values()])
        }
        provisioned = len(users) == len(REVIEWER_DEMO_ACCOUNTS) and all(
            (user := users.get(entry["email"])) is not None
            and user.is_active
            and user.is_demo_account
            and user.role == User.Role.CUSTOMER
            and not user.is_staff
            and not user.is_superuser
            for entry in REVIEWER_DEMO_ACCOUNTS.values()
        )
        return Response({
            "enabled": reviewer_demo_window_is_open() and provisioned,
            "starts_at": settings.REVIEWER_DEMO_START_AT.isoformat() if settings.REVIEWER_DEMO_START_AT else None,
            "expires_at": settings.REVIEWER_DEMO_EXPIRES_AT.isoformat() if settings.REVIEWER_DEMO_EXPIRES_AT else None,
            "accounts": [
                {"demo_role": key, **entry}
                for key, entry in REVIEWER_DEMO_ACCOUNTS.items()
            ],
        })

    @extend_schema(request=ReviewerDemoLoginSerializer, responses={200: ReviewerDemoSessionSerializer})
    def post(self, request):
        serializer = ReviewerDemoLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not reviewer_demo_window_is_open():
            return Response({"detail": "Reviewer demo access is not currently available."}, status=status.HTTP_403_FORBIDDEN)

        account = REVIEWER_DEMO_ACCOUNTS[serializer.validated_data["demo_role"]]
        user = User.objects.filter(
            email=account["email"],
            role=User.Role.CUSTOMER,
            is_active=True,
            is_demo_account=True,
            is_staff=False,
            is_superuser=False,
        ).first()
        if user is None:
            return Response({"detail": "Reviewer demo access is not configured yet."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        refresh = RefreshToken.for_user(user)
        refresh["role"] = User.Role.CUSTOMER
        refresh["demo_account"] = True
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        }, status=status.HTTP_200_OK)


class RefreshView(TokenRefreshView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "token_refresh"


class LogoutView(APIView):
    @extend_schema(request=LogoutSerializer, responses={205: None, 400: dict})
    def post(self, request):
        token = request.data.get("refresh")
        if not token:
            return Response({"detail": "The refresh token is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            RefreshToken(token).blacklist()
        except TokenError:
            return Response({"detail": "The refresh token is invalid or expired."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_205_RESET_CONTENT)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def perform_update(self, serializer):
        if self.request.user.is_demo_account:
            raise PermissionDenied("Reviewer demo accounts cannot change account settings.")
        serializer.save()
