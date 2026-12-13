from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field
from django.db.models import Sum
from django.utils import timezone

from artisans.models import ArtisanProfile
from products.serializers import ProductSerializer
from products.models import Product
from commerce.models import Auction, BookingOffer


class MarketplaceProductSerializer(ProductSerializer):
    artisan = serializers.SerializerMethodField()
    auction_details = serializers.SerializerMethodField()
    booking_details = serializers.SerializerMethodField()

    class Meta(ProductSerializer.Meta):
        fields = [*ProductSerializer.Meta.fields, "artisan", "auction_details", "booking_details"]

    @extend_schema_field(serializers.JSONField(allow_null=True))
    def get_auction_details(self, product):
        if product.purchase_mode != Product.PurchaseMode.AUCTION:
            return None
        try:
            auction: Auction = product.auction
        except Auction.DoesNotExist:
            return None
        highest = auction.bids.order_by("-amount", "created_at").first()
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_current_user_winner = bool(
            highest
            and auction.current_status == Auction.Status.CLOSED
            and getattr(user, "is_authenticated", False)
            and highest.buyer_id == user.pk
        )
        return {
            "status": auction.current_status,
            "starting_price": auction.starting_price,
            "minimum_increment": auction.minimum_increment,
            "current_bid": highest.amount if highest else None,
            "next_minimum_bid": highest.amount + auction.minimum_increment if highest else auction.starting_price,
            "starts_at": auction.starts_at,
            "ends_at": auction.ends_at,
            "bid_count": auction.bids.count(),
            "is_current_user_winner": is_current_user_winner,
        }

    @extend_schema_field(serializers.JSONField(allow_null=True))
    def get_booking_details(self, product):
        if product.purchase_mode != Product.PurchaseMode.BOOKING:
            return None
        try:
            offer: BookingOffer = product.booking_offer
        except BookingOffer.DoesNotExist:
            return None
        if not offer.active:
            return None
        confirmed = offer.bookings.filter(status="confirmed").aggregate(total=Sum("quantity"))["total"] or 0
        pending = offer.bookings.filter(status="pending_payment", checkout_expires_at__gt=timezone.now()).aggregate(total=Sum("quantity"))["total"] or 0
        remaining = None if offer.capacity is None else max(0, offer.capacity - confirmed - pending)
        return {"booking_price": offer.booking_price, "capacity": offer.capacity, "available_quantity": remaining, "terms": offer.terms}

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
