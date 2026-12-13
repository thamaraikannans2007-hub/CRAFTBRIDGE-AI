from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q
from django.utils import timezone

from products.models import Product


class Cart(models.Model):
    buyer = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="shopping_cart")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Cart for buyer {self.buyer_id}"


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="cart_items")
    quantity = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at", "id"]
        constraints = [
            models.UniqueConstraint(fields=["cart", "product"], name="cart_product_once"),
            models.CheckConstraint(condition=Q(quantity__gte=1, quantity__lte=99), name="cart_item_quantity_bounds"),
        ]


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING_PAYMENT = "pending_payment", "Pending payment"
        PAYMENT_SUCCESSFUL = "payment_successful", "Payment successful"
        PROCESSING = "processing", "Order processing"
        DELIVERED = "delivered", "Order delivered"
        PAYMENT_FAILED = "payment_failed", "Payment failed"
        CANCELLED = "cancelled", "Cancelled"
        EXPIRED = "expired", "Expired"

    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="commerce_orders")
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    currency = models.CharField(max_length=3, default="INR")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING_PAYMENT, db_index=True)
    checkout_expires_at = models.DateTimeField(null=True, blank=True)
    client_request_key = models.CharField(max_length=128, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [models.Index(fields=["buyer", "status", "created_at"], name="commerce_order_buyer_idx")]
        constraints = [models.UniqueConstraint(
            fields=["buyer", "client_request_key"], condition=~Q(client_request_key=""),
            name="order_buyer_request_key_uniq",
        )]


class OrderItem(models.Model):
    class FulfillmentStatus(models.TextChoices):
        PAYMENT_PENDING = "payment_pending", "Payment pending"
        PAYMENT_SUCCESSFUL = "payment_successful", "Payment successful"
        PROCESSING = "processing", "Order processing"
        DELIVERED = "delivered", "Order delivered"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, related_name="sold_order_items")
    product_title = models.CharField(max_length=160)
    quantity = models.PositiveSmallIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    fulfillment_status = models.CharField(max_length=20, choices=FulfillmentStatus.choices, default=FulfillmentStatus.PAYMENT_PENDING, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.CheckConstraint(condition=Q(quantity__gte=1), name="order_item_qty_positive")]

    @property
    def line_total(self):
        return self.unit_price * self.quantity


class Auction(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        SCHEDULED = "scheduled", "Scheduled"
        CLOSED = "closed", "Closed"
        CANCELLED = "cancelled", "Cancelled"

    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name="auction")
    starting_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    minimum_increment = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("1.00"), validators=[MinValueValidator(Decimal("0.01"))])
    starts_at = models.DateTimeField(default=timezone.now)
    ends_at = models.DateTimeField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [models.Index(fields=["status", "ends_at"], name="auction_status_end_idx")]
        constraints = [models.CheckConstraint(condition=Q(ends_at__gt=models.F("starts_at")), name="auction_end_after_start")]

    @property
    def current_status(self):
        now = timezone.now()
        if self.status == self.Status.CANCELLED:
            return self.Status.CANCELLED
        if now < self.starts_at:
            return self.Status.SCHEDULED
        if now >= self.ends_at:
            return self.Status.CLOSED
        return self.Status.ACTIVE


class Bid(models.Model):
    auction = models.ForeignKey(Auction, on_delete=models.CASCADE, related_name="bids")
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="auction_bids")
    amount = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-amount", "created_at", "id"]
        indexes = [models.Index(fields=["auction", "-amount", "created_at"], name="auction_bid_rank_idx")]
        constraints = [models.CheckConstraint(condition=Q(amount__gt=0), name="auction_bid_amount_positive")]


class BookingOffer(models.Model):
    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name="booking_offer")
    booking_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    capacity = models.PositiveIntegerField(null=True, blank=True, help_text="Leave blank for no fixed slot limit.")
    terms = models.TextField(blank=True, default="")
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.CheckConstraint(condition=Q(capacity__isnull=True) | Q(capacity__gte=1), name="booking_capacity_positive")]


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING_PAYMENT = "pending_payment", "Pending payment"
        CONFIRMED = "confirmed", "Booking confirmed"
        PAYMENT_FAILED = "payment_failed", "Payment failed"
        CANCELLED = "cancelled", "Cancelled"
        EXPIRED = "expired", "Expired"

    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bookings")
    offer = models.ForeignKey(BookingOffer, on_delete=models.PROTECT, related_name="bookings")
    quantity = models.PositiveSmallIntegerField(default=1)
    amount = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING_PAYMENT, db_index=True)
    checkout_expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        indexes = [models.Index(fields=["buyer", "status", "created_at"], name="booking_buyer_status_idx")]
        constraints = [
            models.CheckConstraint(condition=Q(quantity__gte=1, quantity__lte=99), name="booking_quantity_bounds"),
            models.UniqueConstraint(fields=["buyer", "offer"], condition=Q(status__in=["pending_payment", "confirmed"]), name="buyer_active_booking_once"),
        ]


class RazorpayCheckout(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CAPTURED = "captured", "Captured"
        FAILED = "failed", "Failed"
        CANCELLED = "cancelled", "Cancelled"

    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="payment_checkouts")
    order = models.ForeignKey(Order, on_delete=models.CASCADE, null=True, blank=True, related_name="payment_attempts")
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, null=True, blank=True, related_name="payment_attempts")
    provider_order_id = models.CharField(max_length=80, unique=True, null=True, blank=True)
    provider_payment_id = models.CharField(max_length=80, unique=True, null=True, blank=True)
    amount_paise = models.PositiveBigIntegerField()
    currency = models.CharField(max_length=3, default="INR")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING, db_index=True)
    receipt = models.CharField(max_length=40, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        constraints = [
            models.CheckConstraint(
                condition=(Q(order__isnull=False, booking__isnull=True) | Q(order__isnull=True, booking__isnull=False)),
                name="checkout_exactly_one_purchase",
            ),
            models.CheckConstraint(condition=Q(amount_paise__gt=0), name="checkout_amount_positive"),
            models.UniqueConstraint(fields=["order"], condition=Q(order__isnull=False, status="pending"), name="order_one_pending_checkout"),
            models.UniqueConstraint(fields=["booking"], condition=Q(booking__isnull=False, status="pending"), name="booking_one_pending_checkout"),
        ]
