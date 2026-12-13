from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from artisans.models import ArtisanProfile
from products.serializers import ProductSerializer


class MarketplaceProductSerializer(ProductSerializer):
    artisan = serializers.SerializerMethodField()

    class Meta(ProductSerializer.Meta):
        fields = [*ProductSerializer.Meta.fields, "artisan"]

    @extend_schema_field(serializers.JSONField)
    def get_artisan(self, product) -> dict[str, object]:
        try:
            profile: ArtisanProfile = product.owner.artisan_profile
        except ArtisanProfile.DoesNotExist:
            return {"id": product.owner_id, "name": product.owner.get_full_name(), "craft": "", "location": ""}
        return {
            "id": profile.id,
            "user_id": profile.user_id,
            "name": profile.display_name,
            "craft": profile.craft,
            "biography": profile.biography,
            "location": profile.location,
            "city": profile.city,
            "state": profile.state,
            "profile_image_url": profile.profile_image_url,
        }
