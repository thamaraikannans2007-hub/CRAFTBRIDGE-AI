from decimal import Decimal
import uuid

from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsArtisan, IsCustomer
from products.models import Product
from .models import Auction, Bid, Booking, BookingOffer, Cart, CartItem, Order, OrderItem, RazorpayCheckout
from .serializers import (
    AuctionConfigSerializer, BidCreateSerializer, BidSerializer, BookingCreateSerializer, CheckoutCancelSerializer,
    BookingOfferConfigSerializer, BookingSerializer, CartItemSerializer, CartItemWriteSerializer,
    CartQuantitySerializer, CheckoutProductSerializer, CheckoutResponseSerializer,
    OrderSerializer, PaymentVerificationSerializer,
)
from .services import CommerceError, cancel_checkout_if_unpaid, create_booking, create_checkout, create_order, process_razorpay_webhook, verify_checkout


def _error(error: CommerceError, *, extra=None):
    payload = {"success": False, "code": error.code, "message": error.message}
    if extra:
        payload.update(extra)
    return Response(payload, status=error.status_code)


def _request_key(request):
    return request.headers.get("Idempotency-Key", "").strip()


def _cart_data(cart):
    items = list(cart.items.select_related("product").prefetch_related("product__images").all())
    serialized = CartItemSerializer(items, many=True).data
    subtotal = sum((item.product.price * item.quantity for item in items), Decimal("0.00"))
    return {"items": serialized, "item_count": sum(item.quantity for item in items), "subtotal": subtotal}


class BuyerCartView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(buyer=request.user)
        return Response(_cart_data(cart))


class BuyerCartItemsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request):
        serializer = CartItemWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = get_object_or_404(Product, pk=serializer.validated_data["product_id"], is_published=True)
        if product.purchase_mode != Product.PurchaseMode.NORMAL:
            return Response({"code": "special_purchase_required", "message": "Auction and booking offers use their own purchase flow."}, status=409)
        if product.stock_quantity < 1:
            return Response({"code": "insufficient_stock", "message": "This product is currently out of stock."}, status=409)
        cart, _ = Cart.objects.get_or_create(buyer=request.user)
        item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, defaults={"quantity": serializer.validated_data["quantity"]},
        )
        if not created:
            new_quantity = item.quantity + serializer.validated_data["quantity"]
            if new_quantity > 99:
                return Response({"message": "A cart item cannot exceed 99 units."}, status=400)
            item.quantity = new_quantity
            item.save(update_fields=["quantity", "updated_at"])
        return Response({"success": True, **_cart_data(cart)}, status=201 if created else 200)


class BuyerCartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def patch(self, request, item_id):
        serializer = CartQuantitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = get_object_or_404(CartItem, pk=item_id, cart__buyer=request.user)
        item.quantity = serializer.validated_data["quantity"]
        item.save(update_fields=["quantity", "updated_at"])
        return Response(_cart_data(item.cart))

    def delete(self, request, item_id):
        item = get_object_or_404(CartItem, pk=item_id, cart__buyer=request.user)
        cart = item.cart
        item.delete()
        return Response(_cart_data(cart))


class BuyNowView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request):
        serializer = CheckoutProductSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = serializer.validated_data
        try:
            order = create_order(
                buyer=request.user,
                product_quantities=[(item["product_id"], item["quantity"], None)],
                request_key=_request_key(request),
            )
            checkout = create_checkout(buyer=request.user, order=order)
        except CommerceError as error:
            return _error(error, extra={"order_id": locals().get("order").pk} if locals().get("order") else None)
        return Response({"success": True, "order": OrderSerializer(order).data, "checkout": CheckoutResponseSerializer(checkout).data}, status=201)


class CartCheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request):
        cart = get_object_or_404(Cart, buyer=request.user)
        items = list(cart.items.select_related("product").all())
        try:
            order = create_order(
                buyer=request.user,
                product_quantities=[(item.product_id, item.quantity, None) for item in items],
                request_key=_request_key(request),
            )
            checkout = create_checkout(buyer=request.user, order=order)
        except CommerceError as error:
            return _error(error, extra={"order_id": locals().get("order").pk} if locals().get("order") else None)
        return Response({"success": True, "order": OrderSerializer(order).data, "checkout": CheckoutResponseSerializer(checkout).data}, status=201)


class BuyerOrderListView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def get(self, request):
        orders = Order.objects.filter(buyer=request.user).prefetch_related("items", "payment_attempts")
        return Response(OrderSerializer(orders, many=True).data)


class OrderCheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request, order_id):
        order = get_object_or_404(Order, pk=order_id, buyer=request.user)
        try:
            checkout = create_checkout(buyer=request.user, order=order)
        except CommerceError as error:
            return _error(error)
        return Response({"success": True, "order": OrderSerializer(order).data, "checkout": CheckoutResponseSerializer(checkout).data})


class BookingListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def get(self, request):
        bookings = Booking.objects.filter(buyer=request.user).select_related("offer__product", "offer__product__owner").prefetch_related("payment_attempts")
        return Response(BookingSerializer(bookings, many=True).data)

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        offer = get_object_or_404(BookingOffer, product_id=serializer.validated_data["product_id"])
        try:
            booking = create_booking(buyer=request.user, offer_id=offer.pk, quantity=serializer.validated_data["quantity"])
            checkout = create_checkout(buyer=request.user, booking=booking)
        except CommerceError as error:
            return _error(error, extra={"booking_id": locals().get("booking").pk} if locals().get("booking") else None)
        return Response({"success": True, "booking": BookingSerializer(booking).data, "checkout": CheckoutResponseSerializer(checkout).data}, status=201)


class BookingCheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request, booking_id):
        booking = get_object_or_404(Booking, pk=booking_id, buyer=request.user)
        try:
            checkout = create_checkout(buyer=request.user, booking=booking)
        except CommerceError as error:
            return _error(error)
        return Response({"success": True, "booking": BookingSerializer(booking).data, "checkout": CheckoutResponseSerializer(checkout).data})


class AuctionBidsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        auction = get_object_or_404(Auction.objects.select_related("product"), product_id=product_id, product__is_published=True, product__purchase_mode=Product.PurchaseMode.AUCTION)
        bids = auction.bids.select_related("buyer")[:50]
        return Response({
            "status": auction.current_status,
            "starting_price": auction.starting_price,
            "minimum_increment": auction.minimum_increment,
            "starts_at": auction.starts_at,
            "ends_at": auction.ends_at,
            "current_bid": auction.bids.order_by("-amount", "created_at").values_list("amount", flat=True).first() or auction.starting_price,
            "next_minimum_bid": (auction.bids.order_by("-amount", "created_at").values_list("amount", flat=True).first() or auction.starting_price - auction.minimum_increment) + auction.minimum_increment,
            "bids": BidSerializer(bids, many=True).data,
        })


class AuctionBidCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request, product_id):
        serializer = BidCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            auction = get_object_or_404(Auction.objects.select_for_update().select_related("product"), product_id=product_id, product__is_published=True, product__purchase_mode=Product.PurchaseMode.AUCTION)
            if auction.product.owner_id == request.user.pk:
                return Response({"message": "You cannot bid on your own product."}, status=403)
            now = timezone.now()
            if auction.status == Auction.Status.CANCELLED:
                return Response({"message": "This auction has been cancelled."}, status=409)
            if now < auction.starts_at:
                return Response({"message": "This auction has not started yet."}, status=409)
            if now >= auction.ends_at:
                return Response({"message": "This auction has ended. New bids are closed."}, status=409)
            highest = auction.bids.order_by("-amount", "created_at").first()
            minimum = highest.amount + auction.minimum_increment if highest else auction.starting_price
            amount = serializer.validated_data["amount"]
            if amount < minimum:
                return Response({"message": f"Your bid must be at least ₹{minimum:.2f}.", "minimum_bid": minimum}, status=400)
            bid = Bid.objects.create(auction=auction, buyer=request.user, amount=amount)
        return Response({"success": True, "bid": BidSerializer(bid).data, "minimum_next_bid": bid.amount + auction.minimum_increment}, status=201)


class AuctionWinnerCheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request, product_id):
        auction = get_object_or_404(Auction.objects.select_related("product"), product_id=product_id, product__is_published=True, product__purchase_mode=Product.PurchaseMode.AUCTION)
        if auction.current_status != Auction.Status.CLOSED:
            return Response({"message": "Payment opens after the auction closes."}, status=409)
        winning_bid = auction.bids.order_by("-amount", "created_at").first()
        if not winning_bid or winning_bid.buyer_id != request.user.pk:
            return Response({"message": "Only the winning buyer can pay for this auction."}, status=403)
        try:
            order = create_order(
                buyer=request.user,
                product_quantities=[(auction.product_id, 1, winning_bid.amount)],
                request_key=f"auction-{auction.pk}-winner-{request.user.pk}",
                auction_winner=True,
            )
            checkout = create_checkout(buyer=request.user, order=order)
        except CommerceError as error:
            return _error(error, extra={"order_id": locals().get("order").pk} if locals().get("order") else None)
        return Response({"success": True, "order": OrderSerializer(order).data, "checkout": CheckoutResponseSerializer(checkout).data}, status=201)


class ProductAuctionConfigView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def put(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id, owner=request.user)
        if product.is_published:
            return Response({"message": "Unpublish this product before changing its auction settings."}, status=409)
        if product.purchase_mode != Product.PurchaseMode.AUCTION:
            return Response({"message": "Set this product's purchase mode to auction first."}, status=400)
        serializer = AuctionConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        existing = Auction.objects.filter(product=product).first()
        if existing and existing.bids.exists():
            return Response({"message": "Auction settings cannot change after a bid has been placed."}, status=409)
        auction, _ = Auction.objects.update_or_create(product=product, defaults=serializer.validated_data)
        return Response({"success": True, "auction_id": auction.pk, "status": auction.current_status}, status=200)


class ProductBookingOfferConfigView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def put(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id, owner=request.user)
        if product.is_published:
            return Response({"message": "Unpublish this product before changing its booking offer."}, status=409)
        if product.purchase_mode != Product.PurchaseMode.BOOKING:
            return Response({"message": "Set this product's purchase mode to booking first."}, status=400)
        serializer = BookingOfferConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        offer, _ = BookingOffer.objects.update_or_create(product=product, defaults=serializer.validated_data)
        return Response({"success": True, "offer_id": offer.pk, "booking_price": offer.booking_price, "active": offer.active}, status=200)


class PaymentVerificationView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request):
        serializer = PaymentVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        values = serializer.validated_data
        try:
            checkout, result = verify_checkout(
                buyer=request.user,
                checkout_id=values["checkout_id"],
                order_id=values["razorpay_order_id"],
                payment_id=values["razorpay_payment_id"],
                signature=values["razorpay_signature"],
            )
        except CommerceError as error:
            return _error(error)
        return Response({"success": result == "captured", "status": result, "checkout_id": checkout.pk})


class CheckoutCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def post(self, request):
        serializer = CheckoutCancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = cancel_checkout_if_unpaid(buyer=request.user, checkout_id=serializer.validated_data["checkout_id"])
        except CommerceError as error:
            return _error(error)
        return Response({"success": True, "status": result, "checkout_id": serializer.validated_data["checkout_id"]})


class RazorpayWebhookView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]
    parser_classes = []

    def post(self, request):
        try:
            result = process_razorpay_webhook(
                body=request.body,
                signature=request.headers.get("X-Razorpay-Signature", ""),
            )
        except CommerceError as error:
            return _error(error)
        return Response({"received": True, **result}, status=200)


class BuyerCommerceDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCustomer]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(buyer=request.user)
        orders = Order.objects.filter(buyer=request.user).prefetch_related("items", "payment_attempts")
        bookings = Booking.objects.filter(buyer=request.user).select_related("offer__product", "offer__product__owner").prefetch_related("payment_attempts")
        bids = Bid.objects.filter(buyer=request.user).select_related("auction__product").order_by("-created_at")
        active_bids, won_auctions = [], []
        seen_auctions = set()
        for bid in bids:
            auction = bid.auction
            if auction.pk in seen_auctions:
                continue
            seen_auctions.add(auction.pk)
            highest = auction.bids.order_by("-amount", "created_at").first()
            is_winner = auction.current_status == Auction.Status.CLOSED and highest and highest.pk == bid.pk
            paid = Order.objects.filter(
                buyer=request.user,
                client_request_key=f"auction-{auction.pk}-winner-{request.user.pk}",
                status__in=[Order.Status.PAYMENT_SUCCESSFUL, Order.Status.PROCESSING, Order.Status.DELIVERED],
            ).exists()
            row = {
                "bid_id": bid.pk,
                "product_id": auction.product_id,
                "product_title": auction.product.title,
                "amount": bid.amount,
                "auction_status": auction.current_status,
                "ends_at": auction.ends_at,
                "is_winner": bool(is_winner),
                "can_pay": bool(is_winner and not paid),
            }
            (won_auctions if is_winner else active_bids).append(row)
        return Response({
            "cart": _cart_data(cart),
            "orders": OrderSerializer(orders, many=True).data,
            "bookings": BookingSerializer(bookings, many=True).data,
            "active_bids": active_bids,
            "won_auctions": won_auctions,
        })


class ArtisanOrdersView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get(self, request):
        lines = OrderItem.objects.filter(
            product__owner=request.user,
            order__status__in=[Order.Status.PAYMENT_SUCCESSFUL, Order.Status.PROCESSING, Order.Status.DELIVERED],
        ).select_related("order", "order__buyer", "product").order_by("-order__created_at")
        return Response([{
            "id": line.pk,
            "order_id": line.order_id,
            "product_id": line.product_id,
            "product_title": line.product_title,
            "quantity": line.quantity,
            "unit_price": line.unit_price,
            "line_total": line.line_total,
            "status": line.fulfillment_status,
            "buyer_name": line.order.buyer.get_full_name() or "CraftBridge buyer",
            "created_at": line.order.created_at,
        } for line in lines])


class ArtisanOrderStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def patch(self, request, order_id):
        order = get_object_or_404(Order.objects.filter(items__product__owner=request.user).distinct(), pk=order_id)
        new_status = request.data.get("status")
        transitions = {
            Order.Status.PAYMENT_SUCCESSFUL: {Order.Status.PROCESSING},
            Order.Status.PROCESSING: {Order.Status.DELIVERED},
        }
        # Legacy order-level route is safe only for orders belonging to one artisan.
        if order.items.exclude(product__owner=request.user).exists():
            return Response({"message": "This order contains products from multiple artisans. Update each order item separately."}, status=409)
        lines = order.items.filter(product__owner=request.user)
        if lines.exclude(fulfillment_status=order.status).exists() or new_status not in transitions.get(order.status, set()):
            return Response({"message": "This order status transition is not allowed."}, status=400)
        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        lines.update(fulfillment_status=new_status)
        return Response({"success": True, "order_id": order.pk, "status": order.status})


class ArtisanOrderItemStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def patch(self, request, item_id):
        line = get_object_or_404(
            OrderItem.objects.select_related("order"), pk=item_id, product__owner=request.user,
            order__status__in=[Order.Status.PAYMENT_SUCCESSFUL, Order.Status.PROCESSING, Order.Status.DELIVERED],
        )
        transitions = {
            OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL: {OrderItem.FulfillmentStatus.PROCESSING},
            OrderItem.FulfillmentStatus.PROCESSING: {OrderItem.FulfillmentStatus.DELIVERED},
        }
        next_status = request.data.get("status")
        with transaction.atomic():
            order = Order.objects.select_for_update().get(pk=line.order_id)
            line = OrderItem.objects.select_for_update().get(pk=line.pk)
            if next_status not in transitions.get(line.fulfillment_status, set()):
                return Response({"message": "This order item status transition is not allowed."}, status=400)
            line.fulfillment_status = next_status
            line.save(update_fields=["fulfillment_status"])
            statuses = list(order.items.values_list("fulfillment_status", flat=True))
            if statuses and all(value == OrderItem.FulfillmentStatus.DELIVERED for value in statuses):
                order.status = Order.Status.DELIVERED
                order.save(update_fields=["status", "updated_at"])
            elif statuses and all(value in {OrderItem.FulfillmentStatus.PROCESSING, OrderItem.FulfillmentStatus.DELIVERED} for value in statuses):
                order.status = Order.Status.PROCESSING
                order.save(update_fields=["status", "updated_at"])
        return Response({"success": True, "order_item_id": line.pk, "status": line.fulfillment_status, "order_status": order.status})


class ArtisanBookingsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get(self, request):
        bookings = Booking.objects.filter(offer__product__owner=request.user).select_related("buyer", "offer__product").order_by("-created_at")
        return Response([{
            "id": booking.pk,
            "product_id": booking.offer.product_id,
            "product_title": booking.offer.product.title,
            "buyer_name": booking.buyer.get_full_name() or "CraftBridge buyer",
            "quantity": booking.quantity,
            "amount": booking.amount,
            "status": booking.status,
            "created_at": booking.created_at,
        } for booking in bookings])


class ArtisanAuctionsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsArtisan]

    def get(self, request):
        auctions = Auction.objects.filter(product__owner=request.user).select_related("product").prefetch_related("bids__buyer")
        results = []
        for auction in auctions:
            highest = auction.bids.order_by("-amount", "created_at").first()
            results.append({
                "product_id": auction.product_id,
                "product_title": auction.product.title,
                "status": auction.current_status,
                "starting_price": auction.starting_price,
                "highest_bid": highest.amount if highest else None,
                "winner_name": (highest.buyer.get_full_name() or "CraftBridge buyer") if highest and auction.current_status == Auction.Status.CLOSED else None,
                "ends_at": auction.ends_at,
                "bid_count": auction.bids.count(),
            })
        return Response(results)
