from rest_framework import serializers
from .models import ArtisanProfile


class ArtisanProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = ArtisanProfile
        fields = [
            "id", "user_id", "display_name", "craft", "biography", "location",
            "city", "state", "phone", "years_of_experience", "profile_image_url",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "user_id", "created_at", "updated_at"]


class PublicArtisanProfileSerializer(serializers.ModelSerializer):
    """Public fields for discovery; private contact details stay owner-only."""

    user_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = ArtisanProfile
        fields = [
            "id", "user_id", "display_name", "craft", "biography", "location",
            "city", "state", "years_of_experience", "profile_image_url", "created_at", "updated_at",
        ]
        read_only_fields = fields
