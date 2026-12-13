from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from accounts.permissions import IsArtisan
from .models import ArtisanProfile
from .serializers import ArtisanProfileSerializer, PublicArtisanProfileSerializer


class ArtisanProfileViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PublicArtisanProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        # A private profile may be initialized before the artisan fills it in.
        # Keep those placeholders out of public artisan discovery.
        return ArtisanProfile.objects.select_related("user").exclude(craft="").exclude(location="")


class MyArtisanProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get_profile(self, user):
        full_name = user.get_full_name().strip()
        display_name = full_name or user.email.partition("@")[0] or "Artisan"
        profile, _ = ArtisanProfile.objects.get_or_create(
            user=user,
            defaults={"display_name": display_name, "craft": "", "location": ""},
        )
        return profile

    @extend_schema(responses=ArtisanProfileSerializer)
    def get(self, request):
        return Response(ArtisanProfileSerializer(self.get_profile(request.user)).data)

    @extend_schema(request=ArtisanProfileSerializer, responses={200: ArtisanProfileSerializer, 201: ArtisanProfileSerializer, 409: dict})
    def post(self, request):
        profile = ArtisanProfile.objects.filter(user=request.user).first()
        if profile and (profile.craft or profile.location):
            return Response({"detail": "An artisan profile already exists. Use PATCH to update it."}, status=status.HTTP_409_CONFLICT)
        serializer = ArtisanProfileSerializer(profile, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        response_status = status.HTTP_200_OK if profile else status.HTTP_201_CREATED
        return Response(serializer.data, status=response_status)

    @extend_schema(request=ArtisanProfileSerializer, responses=ArtisanProfileSerializer)
    def patch(self, request):
        profile = self.get_profile(request.user)
        serializer = ArtisanProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
