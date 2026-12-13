from django.conf import settings
from PIL import Image, UnidentifiedImageError
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field

from .exceptions import StorageUnavailable
from .models import Category, Product, ProductImage
from .storage import StorageUploadError


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description"]


class ProductImageSerializer(serializers.ModelSerializer):
    original_image_url = serializers.SerializerMethodField()
    enhanced_image_url = serializers.SerializerMethodField()
    listing_image_url = serializers.SerializerMethodField()
    enhanced_metadata = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ["id", "product", "original_image_url", "enhanced_image_url", "listing_image_url",
                  "selected_variant", "image_type", "processing_status", "original_metadata",
                  "enhanced_metadata", "created_at"]

    def _image_url(self, image_field, stored_url):
        if not image_field:
            return stored_url
        url_cache = getattr(self, "_image_url_cache", None)
        if url_cache is None:
            url_cache = self._image_url_cache = {}
        cache_key = image_field.name
        if cache_key in url_cache:
            return url_cache[cache_key]
        try:
            resolved_url = image_field.url
            url_cache[cache_key] = resolved_url
            return resolved_url
        except StorageUploadError as error:
            raise StorageUnavailable() from error

    @extend_schema_field(serializers.CharField(allow_blank=True))
    def get_original_image_url(self, obj):
        return self._image_url(obj.original_image, obj.original_image_url)

    @extend_schema_field(serializers.CharField(allow_blank=True))
    def get_enhanced_image_url(self, obj):
        return self._image_url(obj.enhanced_image, obj.enhanced_image_url)

    @extend_schema_field(serializers.CharField(allow_blank=True))
    def get_listing_image_url(self, obj):
        if obj.selected_variant == ProductImage.ListingVariant.ENHANCED and obj.enhanced_image:
            return self.get_enhanced_image_url(obj)
        return self.get_original_image_url(obj)

    @extend_schema_field(serializers.JSONField())
    def get_enhanced_metadata(self, obj):
        # Preserve useful display metadata while keeping backend provider
        # names, model IDs, and remote job identifiers private.
        allowed_fields = {
            "width", "height", "format", "content_type",
            "desired_increase", "processing_time",
        }
        return {
            key: value
            for key, value in (obj.enhanced_metadata or {}).items()
            if key in allowed_fields
        }


class ProductImageVariantRequestSerializer(serializers.Serializer):
    variant = serializers.ChoiceField(choices=ProductImage.ListingVariant.choices)


class ProductSerializer(serializers.ModelSerializer):
    owner_id = serializers.IntegerField(read_only=True)
    category_detail = CategorySerializer(source="category", read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.filter(is_active=True), required=False, allow_null=True)
    source_transcription = serializers.CharField(max_length=16_000, required=False, allow_blank=True, write_only=True)
    tags = serializers.ListField(child=serializers.CharField(max_length=80), required=False, default=list, max_length=30)
    keywords = serializers.ListField(child=serializers.CharField(max_length=80), required=False, default=list, max_length=30)
    is_published = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = ["id", "owner_id", "category", "category_detail", "title", "description", "price",
                  "source_transcription", "tags", "keywords", "stock_quantity", "purchase_mode", "is_published", "published_at", "images", "created_at", "updated_at"]
        read_only_fields = ["id", "owner_id", "is_published", "published_at", "created_at", "updated_at", "images"]

    def validate_purchase_mode(self, value):
        if self.instance and self.instance.is_published and value != self.instance.purchase_mode:
            raise serializers.ValidationError("Unpublish the product before changing its purchase mode.")
        if self.instance and value != self.instance.purchase_mode:
            from commerce.models import Auction, BookingOffer

            try:
                if self.instance.auction.bids.exists():
                    raise serializers.ValidationError("A product with bid history cannot change its purchase mode.")
            except Auction.DoesNotExist:
                pass
            try:
                if self.instance.booking_offer.bookings.exists():
                    raise serializers.ValidationError("A product with booking history cannot change its purchase mode.")
            except BookingOffer.DoesNotExist:
                pass
        return value


class SafeImageField(serializers.ImageField):
    def to_internal_value(self, data):
        try:
            return super().to_internal_value(data)
        except Image.DecompressionBombError as error:
            raise serializers.ValidationError("Image dimensions exceed the safe processing limit.") from error


class ProductImageUploadSerializer(serializers.Serializer):
    image = SafeImageField(write_only=True)

    def validate_image(self, image):
        if image.size > settings.MAX_UPLOAD_SIZE:
            raise serializers.ValidationError(f"Image exceeds the {settings.MAX_UPLOAD_SIZE // (1024 * 1024)} MB size limit.")
        try:
            image.open()
            with Image.open(image) as decoded:
                if decoded.format not in {"JPEG", "PNG", "WEBP"}:
                    raise serializers.ValidationError("Upload a JPEG, PNG, or WebP image.")
                if decoded.width * decoded.height > 40_000_000:
                    raise serializers.ValidationError("Image dimensions exceed the 40 megapixel limit.")
                metadata = {"width": decoded.width, "height": decoded.height, "format": decoded.format}
                decoded.verify()
        except (UnidentifiedImageError, OSError, ValueError) as error:
            raise serializers.ValidationError("The uploaded file is not a valid image.") from error
        finally:
            image.seek(0)
        self.context["image_metadata"] = metadata
        return image
