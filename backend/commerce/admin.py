from django.contrib import admin

from .models import Auction, Bid, Booking, BookingOffer, Cart, CartItem, Order, OrderItem, RazorpayCheckout


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_title", "quantity", "unit_price", "fulfillment_status")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "buyer", "total_amount", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("buyer__email", "items__product_title")
    readonly_fields = ("buyer", "total_amount", "currency", "client_request_key", "created_at", "updated_at")
    inlines = (OrderItemInline,)


@admin.register(RazorpayCheckout)
class RazorpayCheckoutAdmin(admin.ModelAdmin):
    list_display = ("id", "buyer", "provider_order_id", "amount_paise", "currency", "status", "created_at")
    list_filter = ("status", "currency", "created_at")
    search_fields = ("provider_order_id", "provider_payment_id", "receipt", "buyer__email")
    readonly_fields = ("buyer", "order", "booking", "provider_order_id", "provider_payment_id", "amount_paise", "currency", "receipt", "created_at", "updated_at")


admin.site.register([Auction, Bid, BookingOffer, Booking, Cart, CartItem])
