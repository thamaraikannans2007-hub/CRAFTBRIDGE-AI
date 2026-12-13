from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from .models import Auction, Bid, Booking, BookingOffer, Cart, CartItem, Order, OrderItem, RazorpayCheckout
from products.serializers import ProductImageSerializer


class CartItemWriteSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99, default=1)


class CartQuantitySerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class CheckoutProductSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99, default=1)


class BookingCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99, default=1)


class BidCreateSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"))


class AuctionConfigSerializer(serializers.Serializer):
    starting_price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"))
    minimum_increment = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"), default=Decimal("1.00"))
    starts_at = serializers.DateTimeField(required=False, default=timezone.now)
    ends_at = serializers.DateTimeField()

    def validate(self, attrs):
        if attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError({"ends_at": "Auction closing time must be after its start time."})
        return attrs


class BookingOfferConfigSerializer(serializers.Serializer):
    booking_price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"))
    capacity = serializers.IntegerField(min_value=1, allow_null=True, required=False, default=None)
    terms = serializers.CharField(required=False, allow_blank=True, max_length=5000, default="")
    active = serializers.BooleanField(required=False, default=True)


class PaymentVerificationSerializer(serializers.Serializer):
    checkout_id = serializers.IntegerField(min_value=1)
    razorpay_order_id = serializers.CharField(max_length=80)
    razorpay_payment_id = serializers.CharField(max_length=80)
    razorpay_signature = serializers.RegexField(r"^[A-Fa-f0-9]{64}$", max_length=64)


class CheckoutCancelSerializer(serializers.Serializer):
    checkout_id = serializers.IntegerField(min_value=1)


class CartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    title = serializers.CharField(source="product.title", read_only=True)
    price = serializers.DecimalField(source="product.price", max_digits=10, decimal_places=2, read_only=True)
    stock_quantity = serializers.IntegerField(source="product.stock_quantity", read_only=True)
    purchase_mode = serializers.CharField(source="product.purchase_mode", read_only=True)
    line_total = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ["id", "product_id", "title", "price", "quantity", "line_total", "stock_quantity", "purchase_mode", "image_url"]

    def get_line_total(self, item):
        return item.product.price * item.quantity

    def get_image_url(self, item):
        image = next((image for image in item.product.images.all() if image.selected_variant == "enhanced" and image.enhanced_image), None)
        image = image or item.product.images.first()
        if image is None:
            return ""
        return ProductImageSerializer(image).data["listing_image_url"]


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.ReadOnlyField()
    status = serializers.CharField(source="fulfillment_status", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_title", "quantity", "unit_price", "line_total", "status"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "total_amount", "currency", "status", "payment_status", "items", "created_at", "updated_at"]

    def get_payment_status(self, order):
        latest = order.payment_attempts.first()
        return latest.status if latest else "not_started"


class BookingSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="offer.product.title", read_only=True)
    artisan_name = serializers.CharField(source="offer.product.owner.get_full_name", read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = ["id", "product_title", "artisan_name", "quantity", "amount", "status", "payment_status", "created_at", "updated_at"]

    def get_payment_status(self, booking):
        latest = booking.payment_attempts.first()
        return latest.status if latest else "not_started"


class BidSerializer(serializers.ModelSerializer):
    buyer_name = serializers.SerializerMethodField()

    class Meta:
        model = Bid
        fields = ["id", "buyer_name", "amount", "created_at"]

    def get_buyer_name(self, bid):
        return "Buyer"


class CheckoutResponseSerializer(serializers.ModelSerializer):
    key_id = serializers.SerializerMethodField()
    mode = serializers.SerializerMethodField()
    order_id = serializers.CharField(source="provider_order_id")
    amount = serializers.IntegerField(source="amount_paise")
    status = serializers.CharField()

    class Meta:
        model = RazorpayCheckout
        fields = ["id", "key_id", "order_id", "amount", "currency", "status", "mode"]

    def get_key_id(self, checkout):
        from django.conf import settings

        return settings.RAZORPAY_KEY_ID

    def get_mode(self, checkout):
        from django.conf import settings

        return settings.RAZORPAY_MODE
