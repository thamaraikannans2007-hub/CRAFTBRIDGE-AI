from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from accounts.permissions import IsArtisan
from .models import ArtisanProfile
from .serializers import ArtisanProfileSerializer, PublicArtisanProfileSerializer


class ArtisanProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ArtisanProfile.objects.select_related("user").all()
    serializer_class = PublicArtisanProfileSerializer
    permission_classes = [permissions.AllowAny]


class MyArtisanProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get_profile(self, user):
        try:
            return user.artisan_profile
        except ArtisanProfile.DoesNotExist as error:
            raise NotFound("Create your artisan profile before requesting it.") from error

    @extend_schema(responses=ArtisanProfileSerializer)
    def get(self, request):
        return Response(ArtisanProfileSerializer(self.get_profile(request.user)).data)

    @extend_schema(request=ArtisanProfileSerializer, responses={201: ArtisanProfileSerializer, 409: dict})
    def post(self, request):
        if ArtisanProfile.objects.filter(user=request.user).exists():
            return Response({"detail": "An artisan profile already exists. Use PATCH to update it."}, status=status.HTTP_409_CONFLICT)
        serializer = ArtisanProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @extend_schema(request=ArtisanProfileSerializer, responses=ArtisanProfileSerializer)
    def patch(self, request):
        profile = self.get_profile(request.user)
        serializer = ArtisanProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
