from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from accounts.permissions import IsArtisan
from config.throttles import LoggedScopedRateThrottle
from products.models import Product
from products.serializers import ProductImageSerializer
from .models import MarketplaceConnection, MarketplaceListing, MarketplaceSyncLog
from .registry import CHANNELS, CHANNEL_BY_KEY, provider_factory
from .serializers import MarketplaceExportRequestSerializer, MarketplaceListingStatusSerializer


class MarketplaceOverviewView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    @extend_schema(responses={200: dict, 400: dict, 404: dict})
    def get(self, request):
        product_id = request.query_params.get("product_id", "")
        if not product_id.isdecimal():
            raise ValidationError({"product_id": "Choose one of your products to view publishing destinations."})
        product = get_object_or_404(
            Product.objects.select_related("category"), pk=int(product_id), owner=request.user
        )
        listings = {
            row.marketplace: row
            for row in MarketplaceListing.objects.filter(product=product)
        }
        connections = {
            row.marketplace: row
            for row in MarketplaceConnection.objects.filter(artisan=request.user)
        }
        channels = []
        for definition in CHANNELS:
            listing = listings.get(definition.key)
            connection = connections.get(definition.key)
            if definition.key == "craftbridge":
                product_status = "PUBLISHED" if product.is_published else "READY_TO_PUBLISH"
                connection_status = "CONNECTED"
            else:
                if listing:
                    product_status = listing.status.upper()
                elif connection and connection.status not in {
                    MarketplaceConnection.Status.NOT_CONNECTED,
                    MarketplaceConnection.Status.CONNECTED,
                }:
                    product_status = connection.status.upper()
                else:
                    product_status = definition.default_product_status.upper()
                connection_status = connection.status.upper() if connection and connection.status not in {
                    MarketplaceConnection.Status.NOT_CONNECTED,
                    MarketplaceConnection.Status.CONNECTED,
                } else "NOT_CONNECTED"
            channels.append({
                "key": definition.key,
                "name": definition.name,
                "integration_mode": definition.integration_mode,
                "status": product_status,
                "connection_status": connection_status,
                "publishing_available": definition.integration_mode == "native",
                "manual_export_available": definition.integration_mode == "manual_export",
                "seller_portal_url": definition.seller_portal_url,
                "documentation_url": definition.documentation_url,
                "status_note": definition.status_note,
                "external_listing_id": listing.external_listing_id if listing else "",
                "external_product_url": listing.external_product_url if listing else "",
                "last_synced_at": listing.last_synced_at if listing else None,
                "error_message": listing.error_message if listing and listing.status == MarketplaceListing.Status.FAILED else "",
            })
        return Response({"product_id": product.pk, "channels": channels})


class MarketplaceListingListView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    @extend_schema(responses={200: MarketplaceListingStatusSerializer(many=True), 400: dict})
    def get(self, request):
        product_id = request.query_params.get("product_id", "")
        if not product_id.isdecimal():
            raise ValidationError({"product_id": "A product_id is required."})
        get_object_or_404(Product, pk=int(product_id), owner=request.user)
        queryset = MarketplaceListing.objects.filter(product_id=int(product_id)).order_by("marketplace")
        return Response(MarketplaceListingStatusSerializer(queryset, many=True).data)


class MarketplaceManualExportView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]
    throttle_classes = [LoggedScopedRateThrottle]
    throttle_scope = "marketplace_export"

    @extend_schema(request=MarketplaceExportRequestSerializer, responses={200: dict, 400: dict, 404: dict})
    def post(self, request, marketplace):
        definition = CHANNEL_BY_KEY.get(marketplace)
        if definition is None or definition.integration_mode != "manual_export":
            raise ValidationError({"marketplace": "This destination does not support manual exports."})
        request_serializer = MarketplaceExportRequestSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)
        product = get_object_or_404(
            Product.objects.select_related("category").prefetch_related("images"),
            pk=request_serializer.validated_data["product_id"],
            owner=request.user,
        )
        if not product.is_published:
            raise ValidationError({"product_id": "Publish this product to CraftBridge before preparing an external listing."})

        image_rows = ProductImageSerializer(product.images.all(), many=True, context={"request": request}).data
        images = [row["listing_image_url"] for row in image_rows if row.get("listing_image_url")]
        if not images:
            raise ValidationError({"images": "Add a product image before preparing an external listing."})

        provider = provider_factory.get(definition.key)
        missing_fields = provider.validate_product(product)
        if missing_fields:
            raise ValidationError({"product": f"This product is missing required fields: {', '.join(missing_fields)}."})
        product_export = provider.transform_product(product, images)
        export_payload = {
            "marketplace": definition.key,
            "marketplace_name": definition.name,
            "status": MarketplaceListing.Status.MANUAL_ACTION_REQUIRED,
            "external_published": False,
            "instructions": "This export does not publish externally. Review the data and complete listing in the seller portal.",
            "product": product_export,
            "unstructured_fields": [
                "SKU/GTIN, if required by the destination",
                "Material, dimensions, and weight, if required by the destination",
                "HSN, tax, shipping, origin, and return information, if required by the destination",
            ],
            "seller_portal_url": definition.seller_portal_url,
            "documentation_url": definition.documentation_url,
        }
        # Never persist temporary signed image URLs; the seller can request a
        # fresh export to receive current storage links.
        snapshot = {
            "title": product.title,
            "description": product.description,
            "category": product.category.name if product.category_id else None,
            "selling_price": str(product.price),
            "available_quantity": product.stock_quantity,
            "image_count": len(images),
        }
        with transaction.atomic():
            listing, _ = MarketplaceListing.objects.update_or_create(
                product=product,
                marketplace=definition.key,
                defaults={
                    "status": MarketplaceListing.Status.MANUAL_ACTION_REQUIRED,
                    "external_listing_id": "",
                    "external_product_url": "",
                    "last_synced_at": None,
                    "error_message": "",
                    "export_snapshot": snapshot,
                },
            )
            MarketplaceSyncLog.objects.create(
                listing=listing,
                action=MarketplaceSyncLog.Action.EXPORT,
                result=MarketplaceSyncLog.Result.MANUAL_ACTION_REQUIRED,
                message="Export prepared; no external marketplace request was sent.",
                details={"image_count": len(images)},
            )
        return Response({"success": True, "export": export_payload}, status=status.HTTP_200_OK)
