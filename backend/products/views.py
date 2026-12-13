from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.http import FileResponse
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema
from drf_spectacular.types import OpenApiTypes
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from accounts.permissions import IsArtisan
from config.throttles import LoggedScopedRateThrottle
from integrations.services import record_craftbridge_publish, record_craftbridge_unpublish
from .exceptions import StorageUnavailable
from .models import Product, ProductImage
from .serializers import (
    ProductImageSerializer,
    ProductImageUploadSerializer,
    ProductImageVariantRequestSerializer,
    ProductSerializer,
)
from .storage import StorageUploadError


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get_queryset(self):
        return Product.objects.filter(owner=self.request.user).select_related("category", "owner").prefetch_related("images")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        product = self.get_object()
        with transaction.atomic():
            # `category` is nullable, so select_related() uses an outer join.
            # Lock only the Product row; PostgreSQL cannot FOR UPDATE a nullable
            # side of an outer join (and publishing does not need to lock Category).
            product = Product.objects.select_for_update(of=("self",)).select_related("category").get(
                pk=product.pk, owner=request.user
            )
            errors = {}
            if not product.title.strip():
                errors["title"] = "Add a product title before publishing."
            if not product.description.strip():
                errors["description"] = "Add a product description before publishing."
            if not product.category_id or not product.category.is_active:
                errors["category"] = "Choose an active catalog category before publishing."
            if product.price <= 0:
                errors["price"] = "Enter a selling price greater than zero before publishing."
            if product.stock_quantity < 1:
                errors["stock_quantity"] = "Add at least one item to inventory before publishing."
            if product.purchase_mode == Product.PurchaseMode.AUCTION and not hasattr(product, "auction"):
                errors["purchase_mode"] = "Configure auction dates and starting bid before publishing."
            if product.purchase_mode == Product.PurchaseMode.BOOKING and not hasattr(product, "booking_offer"):
                errors["purchase_mode"] = "Configure booking price and availability before publishing."
            if not ProductImage.objects.filter(product=product).exclude(original_image="").exists():
                errors["images"] = "Upload at least one product image before publishing."
            if errors:
                raise ValidationError(errors)

            if not product.is_published:
                product.is_published = True
                product.published_at = timezone.now()
                product.save(update_fields=["is_published", "published_at", "updated_at"])
            elif product.published_at is None:
                # Preserve compatibility with listings published before the
                # publication timestamp was introduced.
                product.published_at = timezone.now()
                product.save(update_fields=["published_at", "updated_at"])
            public_url = f"{settings.PUBLIC_WEB_URL}/marketplace/products/{product.pk}"
            record_craftbridge_publish(product, public_url)

        data = self.get_serializer(product).data
        data.update({
            "success": True,
            "product_id": product.pk,
            "status": "PUBLISHED",
            "public_url": public_url,
        })
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        product = self.get_object()
        with transaction.atomic():
            product.is_published = False
            product.save(update_fields=["is_published", "updated_at"])
            record_craftbridge_unpublish(product)
        return Response(self.get_serializer(product).data)

    @action(detail=False, methods=["get"], permission_classes=[permissions.AllowAny])
    def published(self, request):
        products = Product.objects.filter(is_published=True).select_related(
            "category", "owner"
        ).prefetch_related("images")
        page = self.paginate_queryset(products)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        return Response(self.get_serializer(products, many=True).data)


class ProductImageUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, LoggedScopedRateThrottle]
    throttle_scope = "product_upload"

    @extend_schema(request=ProductImageUploadSerializer, responses={201: ProductImageSerializer, 400: dict})
    def post(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id, owner=request.user)
        serializer = ProductImageUploadSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        uploaded = serializer.validated_data["image"]
        image = ProductImage(product=product, original_metadata={
            **serializer.context["image_metadata"], "byte_size": uploaded.size,
            "content_type": uploaded.content_type or "", "original_filename": uploaded.name,
        })
        uploaded.name = f"upload.{serializer.context['image_metadata']['format'].lower()}"
        uploaded.content_type = {"jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}[serializer.context["image_metadata"]["format"].lower()]
        image.image_type = uploaded.content_type
        image.original_metadata["content_type"] = uploaded.content_type
        try:
            image.original_image.save(uploaded.name, uploaded, save=False)
            image.original_image_url = image.original_image.url
            image.save()
        except StorageUploadError as error:
            image.original_image.delete(save=False)
            raise StorageUnavailable() from error
        return Response(ProductImageSerializer(image).data, status=status.HTTP_201_CREATED)


class ProductImageVariantView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    @extend_schema(request=ProductImageVariantRequestSerializer, responses={200: ProductImageSerializer, 400: dict})
    def patch(self, request, image_id):
        image = get_object_or_404(ProductImage, pk=image_id, product__owner=request.user)
        serializer = ProductImageVariantRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        variant = serializer.validated_data["variant"]
        if variant == ProductImage.ListingVariant.ENHANCED and not image.enhanced_image:
            return Response({"detail": "Enhance this image before selecting it for the listing."}, status=status.HTTP_400_BAD_REQUEST)
        image.selected_variant = variant
        image.save(update_fields=["selected_variant"])
        return Response(ProductImageSerializer(image).data)


class ProductEnhancedImageDownloadView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    @extend_schema(responses={200: OpenApiTypes.BINARY, 404: dict, 503: dict})
    def get(self, request, image_id):
        image = get_object_or_404(ProductImage, pk=image_id, product__owner=request.user)
        if not image.enhanced_image:
            return Response({"detail": "No enhanced image is available to download."}, status=status.HTTP_404_NOT_FOUND)
        extension = (image.enhanced_metadata or {}).get("format", "png").lower()
        content_type = (image.enhanced_metadata or {}).get("content_type", "image/png")
        try:
            return FileResponse(
                image.enhanced_image.open("rb"),
                as_attachment=True,
                filename=f"craftbridge-product-{image.product_id}-enhanced.{extension}",
                content_type=content_type,
            )
        except StorageUploadError as error:
            raise StorageUnavailable() from error
