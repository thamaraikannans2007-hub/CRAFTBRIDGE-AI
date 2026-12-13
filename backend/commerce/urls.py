from django.urls import path

from .views import (
    ArtisanAuctionsView, ArtisanBookingsView, ArtisanOrderItemStatusView, ArtisanOrderStatusView, ArtisanOrdersView,
    AuctionBidCreateView, AuctionBidsView, AuctionWinnerCheckoutView, BookingCheckoutView,
    BookingListCreateView, BuyerCartItemDetailView, BuyerCartItemsView, BuyerCartView,
    BuyerCommerceDashboardView, BuyerOrderListView, BuyNowView, CartCheckoutView, CheckoutCancelView,
    OrderCheckoutView, PaymentVerificationView, ProductAuctionConfigView,
    ProductBookingOfferConfigView, RazorpayWebhookView,
)

urlpatterns = [
    path("cart/", BuyerCartView.as_view(), name="buyer-cart"),
    path("cart/items/", BuyerCartItemsView.as_view(), name="buyer-cart-items"),
    path("cart/items/<int:item_id>/", BuyerCartItemDetailView.as_view(), name="buyer-cart-item-detail"),
    path("checkout/buy-now/", BuyNowView.as_view(), name="buyer-buy-now"),
    path("checkout/cart/", CartCheckoutView.as_view(), name="buyer-cart-checkout"),
    path("orders/", BuyerOrderListView.as_view(), name="buyer-orders"),
    path("orders/<int:order_id>/checkout/", OrderCheckoutView.as_view(), name="buyer-order-checkout"),
    path("bookings/", BookingListCreateView.as_view(), name="buyer-bookings"),
    path("bookings/<int:booking_id>/checkout/", BookingCheckoutView.as_view(), name="buyer-booking-checkout"),
    path("auctions/<int:product_id>/bids/", AuctionBidsView.as_view(), name="auction-bids"),
    path("auctions/<int:product_id>/bid/", AuctionBidCreateView.as_view(), name="auction-bid-create"),
    path("auctions/<int:product_id>/pay/", AuctionWinnerCheckoutView.as_view(), name="auction-winner-checkout"),
    path("products/<int:product_id>/auction/", ProductAuctionConfigView.as_view(), name="product-auction-config"),
    path("products/<int:product_id>/booking-offer/", ProductBookingOfferConfigView.as_view(), name="product-booking-config"),
    path("buyer/dashboard/", BuyerCommerceDashboardView.as_view(), name="buyer-commerce-dashboard"),
    path("artisan/orders/", ArtisanOrdersView.as_view(), name="artisan-orders"),
    path("artisan/orders/<int:order_id>/status/", ArtisanOrderStatusView.as_view(), name="artisan-order-status"),
    path("artisan/order-items/<int:item_id>/status/", ArtisanOrderItemStatusView.as_view(), name="artisan-order-item-status"),
    path("artisan/bookings/", ArtisanBookingsView.as_view(), name="artisan-bookings"),
    path("artisan/auctions/", ArtisanAuctionsView.as_view(), name="artisan-auctions"),
    path("payments/verify/", PaymentVerificationView.as_view(), name="razorpay-payment-verify"),
    path("payments/cancel/", CheckoutCancelView.as_view(), name="razorpay-payment-cancel"),
    path("payments/webhook/", RazorpayWebhookView.as_view(), name="razorpay-webhook"),
]
