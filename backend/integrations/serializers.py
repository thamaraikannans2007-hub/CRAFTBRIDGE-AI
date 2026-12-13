from rest_framework import serializers


class MarketplaceExportRequestSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)


class MarketplaceListingStatusSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    product_id = serializers.IntegerField()
    marketplace = serializers.CharField()
    status = serializers.CharField()
    external_listing_id = serializers.CharField(allow_blank=True)
    external_product_url = serializers.CharField(allow_blank=True)
    last_synced_at = serializers.DateTimeField(allow_null=True)
    error_message = serializers.CharField(allow_blank=True)
    updated_at = serializers.DateTimeField()
