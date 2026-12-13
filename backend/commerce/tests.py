import hashlib
import hmac
import json
from datetime import timedelta
from decimal import Decimal
from unittest.mock import Mock, patch

import requests
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from products.models import Product
from .models import Auction, Bid, Booking, BookingOffer, Cart, CartItem, Order, OrderItem, RazorpayCheckout


def provider_response(payload, code=200):
    response = Mock()
    response.status_code = code
    response.json.return_value = payload
    return response


class CommerceWorkflowTests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("maker@craft.test", "StrongPassphrase!274", role="artisan", first_name="Maker")
        self.buyer = User.objects.create_user("buyer@craft.test", "StrongPassphrase!274", role="customer", first_name="Buyer")
        self.other_buyer = User.objects.create_user("other@craft.test", "StrongPassphrase!274", role="customer")
        self.product = Product.objects.create(
            owner=self.artisan, title="Clay Bowl", description="Handmade bowl", price=Decimal("25.00"),
            stock_quantity=5, is_published=True,
        )
        self.client.force_authenticate(self.buyer)

    def test_demo_buyer_jwt_only_reads_its_own_purchase_records(self):
        own_order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"))
        Order.objects.create(buyer=self.other_buyer, total_amount=Decimal("50.00"))
        self.buyer.is_demo_account = True
        self.buyer.save(update_fields=["is_demo_account"])
        now = timezone.now()
        demo_client = APIClient()
        demo_client.credentials(HTTP_AUTHORIZATION=f"Bearer {RefreshToken.for_user(self.buyer).access_token}")

        with self.settings(
            REVIEWER_DEMO_ENABLED=True,
            REVIEWER_DEMO_START_AT=now - timedelta(minutes=1),
            REVIEWER_DEMO_EXPIRES_AT=now + timedelta(days=7),
        ):
            response = demo_client.get("/api/commerce/orders/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([order["id"] for order in response.data], [own_order.pk])

    @patch("commerce.services.requests.post")
    def test_buy_now_uses_database_price_and_creates_pending_razorpay_checkout(self, post):
        post.return_value = provider_response({"id": "order_razor_1", "amount": 2500, "currency": "INR"})
        with self.settings(RAZORPAY_MODE="test", RAZORPAY_KEY_ID="rzp_test_public", RAZORPAY_KEY_SECRET="server-only-test-secret"):
            response = self.client.post(
                "/api/commerce/checkout/buy-now/",
                {"product_id": self.product.pk, "quantity": 1, "amount": 1},
                format="json",
                HTTP_IDEMPOTENCY_KEY="normal-purchase-1",
            )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        order = Order.objects.get(pk=response.data["order"]["id"])
        self.assertEqual(order.total_amount, Decimal("25.00"))
        self.assertEqual(order.status, Order.Status.PENDING_PAYMENT)
        self.assertEqual(response.data["checkout"]["amount"], 2500)
        self.assertEqual(response.data["checkout"]["key_id"], "rzp_test_public")
        self.assertEqual(response.data["checkout"]["mode"], "test")
        self.assertNotIn("server-only-test-secret", str(response.data))
        self.assertEqual(post.call_args.kwargs["json"]["amount"], 2500)
        self.assertEqual(post.call_args.kwargs["auth"], ("rzp_test_public", "server-only-test-secret"))

    @patch("commerce.services.requests.post")
    def test_live_checkout_is_blocked_until_explicitly_enabled(self, post):
        with self.settings(
            RAZORPAY_MODE="live", RAZORPAY_LIVE_ENABLED=False,
            RAZORPAY_KEY_ID="live_public", RAZORPAY_KEY_SECRET="live_server_secret",
        ):
            response = self.client.post("/api/commerce/checkout/buy-now/", {"product_id": self.product.pk}, format="json")
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["code"], "razorpay_live_disabled")
        post.assert_not_called()

    @patch("commerce.services.requests.post")
    def test_missing_razorpay_configuration_never_fakes_payment_or_drops_the_order(self, post):
        with self.settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET=""):
            response = self.client.post("/api/commerce/checkout/buy-now/", {"product_id": self.product.pk}, format="json")
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["code"], "razorpay_not_configured")
        self.assertEqual(Order.objects.get().status, Order.Status.PENDING_PAYMENT)
        post.assert_not_called()

    @patch("commerce.services.requests.post", side_effect=requests.Timeout)
    def test_provider_timeout_is_reported_and_checkout_failure_is_persisted(self, post):
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/checkout/buy-now/", {"product_id": self.product.pk}, format="json")

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(response.data["code"], "razorpay_timeout")
        self.assertEqual(Order.objects.get().status, Order.Status.PENDING_PAYMENT)
        self.assertEqual(RazorpayCheckout.objects.get().status, RazorpayCheckout.Status.FAILED)
        post.assert_called_once()

    def test_expired_checkout_status_is_committed_before_retry_error(self):
        order = Order.objects.create(
            buyer=self.buyer, total_amount=Decimal("25.00"), checkout_expires_at=timezone.now() - timedelta(minutes=1),
        )
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post(f"/api/commerce/orders/{order.pk}/checkout/", {}, format="json")

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.EXPIRED)

    def test_cart_add_is_deduplicated_and_quantity_can_be_changed_or_removed(self):
        first = self.client.post("/api/commerce/cart/items/", {"product_id": self.product.pk, "quantity": 1}, format="json")
        second = self.client.post("/api/commerce/cart/items/", {"product_id": self.product.pk, "quantity": 2}, format="json")
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        item = CartItem.objects.get()
        self.assertEqual(item.quantity, 3)
        updated = self.client.patch(f"/api/commerce/cart/items/{item.pk}/", {"quantity": 4}, format="json")
        self.assertEqual(updated.data["items"][0]["quantity"], 4)
        deleted = self.client.delete(f"/api/commerce/cart/items/{item.pk}/")
        self.assertEqual(deleted.status_code, status.HTTP_200_OK)
        self.assertEqual(deleted.data["item_count"], 0)

    @patch("commerce.services.requests.get")
    @patch("commerce.services.requests.post")
    def test_verified_captured_payment_confirms_order_and_decrements_inventory(self, post, get):
        Cart.objects.create(buyer=self.buyer)
        CartItem.objects.create(cart=self.buyer.shopping_cart, product=self.product, quantity=2)
        post.return_value = provider_response({"id": "order_razor_2", "amount": 5000, "currency": "INR"})
        get.return_value = provider_response({
            "id": "pay_razor_2", "order_id": "order_razor_2", "amount": 5000,
            "currency": "INR", "status": "captured", "captured": True,
        })
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            checkout_response = self.client.post("/api/commerce/checkout/cart/", {}, format="json")
            self.assertEqual(checkout_response.status_code, status.HTTP_201_CREATED)
            checkout_id = checkout_response.data["checkout"]["id"]
            signature = hmac.new(b"test-secret", b"order_razor_2|pay_razor_2", hashlib.sha256).hexdigest()
            verified = self.client.post("/api/commerce/payments/verify/", {
                "checkout_id": checkout_id,
                "razorpay_order_id": "order_razor_2",
                "razorpay_payment_id": "pay_razor_2",
                "razorpay_signature": signature,
            }, format="json")
            verified_again = self.client.post("/api/commerce/payments/verify/", {
                "checkout_id": checkout_id,
                "razorpay_order_id": "order_razor_2",
                "razorpay_payment_id": "pay_razor_2",
                "razorpay_signature": signature,
            }, format="json")
        self.assertEqual(verified.status_code, status.HTTP_200_OK)
        self.assertEqual(verified.data["status"], "captured")
        self.assertEqual(verified_again.data["status"], "captured")
        self.assertEqual(get.call_count, 1)
        order = Order.objects.get()
        self.assertEqual(order.status, Order.Status.PAYMENT_SUCCESSFUL)
        self.assertEqual(order.items.get().fulfillment_status, OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL)
        self.assertEqual(self.product.__class__.objects.get(pk=self.product.pk).stock_quantity, 3)
        self.assertFalse(CartItem.objects.exists())
        self.assertEqual(RazorpayCheckout.objects.get(pk=checkout_id).status, RazorpayCheckout.Status.CAPTURED)

    def test_authorized_payment_remains_pending_until_provider_confirms_capture(self):
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), client_request_key="pending-payment")
        OrderItem.objects.create(order=order, product=self.product, product_title=self.product.title, quantity=1, unit_price=self.product.price)
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, order=order, provider_order_id="order_authorized", amount_paise=2500, receipt="cb-test-authorized",
        )
        payment = provider_response({
            "id": "pay_authorized", "order_id": "order_authorized", "amount": 2500,
            "currency": "INR", "status": "authorized", "captured": False,
        })
        signature = hmac.new(b"test-secret", b"order_authorized|pay_authorized", hashlib.sha256).hexdigest()
        with patch("commerce.services.requests.get", return_value=payment), self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/payments/verify/", {
                "checkout_id": checkout.pk, "razorpay_order_id": "order_authorized",
                "razorpay_payment_id": "pay_authorized", "razorpay_signature": signature,
            }, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "pending")
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PENDING_PAYMENT)
        self.assertEqual(self.product.__class__.objects.get(pk=self.product.pk).stock_quantity, 5)

    def test_provider_reported_payment_failure_keeps_order_unpaid(self):
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), client_request_key="failed-payment")
        OrderItem.objects.create(order=order, product=self.product, product_title=self.product.title, quantity=1, unit_price=self.product.price)
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, order=order, provider_order_id="order_failed", amount_paise=2500, receipt="cb-test-payment-failed",
        )
        payment = provider_response({
            "id": "pay_failed_status", "order_id": "order_failed", "amount": 2500,
            "currency": "INR", "status": "failed", "captured": False,
        })
        signature = hmac.new(b"test-secret", b"order_failed|pay_failed_status", hashlib.sha256).hexdigest()
        with patch("commerce.services.requests.get", return_value=payment), self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/payments/verify/", {
                "checkout_id": checkout.pk, "razorpay_order_id": "order_failed",
                "razorpay_payment_id": "pay_failed_status", "razorpay_signature": signature,
            }, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "failed")
        order.refresh_from_db()
        checkout.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PAYMENT_FAILED)
        self.assertEqual(checkout.status, RazorpayCheckout.Status.FAILED)
        self.assertEqual(self.product.__class__.objects.get(pk=self.product.pk).stock_quantity, 5)

    @patch("commerce.services.requests.get")
    def test_dismissed_checkout_is_cancelled_only_when_razorpay_has_no_payment(self, get):
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), client_request_key="cancelled-checkout")
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, order=order, provider_order_id="order_cancelled", amount_paise=2500, receipt="cb-test-cancelled",
        )
        get.return_value = provider_response({"count": 0, "items": []})
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/payments/cancel/", {"checkout_id": checkout.pk}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "cancelled")
        order.refresh_from_db()
        checkout.refresh_from_db()
        self.assertEqual(order.status, Order.Status.CANCELLED)
        self.assertEqual(checkout.status, RazorpayCheckout.Status.CANCELLED)
        self.assertEqual(get.call_args.args[0].rsplit("/", 1)[-1], "payments")

    @patch("commerce.services.requests.get")
    def test_dismissed_checkout_stays_pending_if_payment_is_authorized(self, get):
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), client_request_key="authorized-dismiss")
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, order=order, provider_order_id="order_still_live", amount_paise=2500, receipt="cb-test-live-payment",
        )
        get.return_value = provider_response({"count": 1, "items": [{"status": "authorized"}]})
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/payments/cancel/", {"checkout_id": checkout.pk}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "pending")
        order.refresh_from_db()
        checkout.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PENDING_PAYMENT)
        self.assertEqual(checkout.status, RazorpayCheckout.Status.PENDING)

    @patch("commerce.services.requests.get")
    @patch("commerce.services.requests.post")
    def test_auction_winner_can_retry_after_provider_confirms_checkout_cancelled(self, post, get):
        self.product.purchase_mode = Product.PurchaseMode.AUCTION
        self.product.save(update_fields=["purchase_mode"])
        auction = Auction.objects.create(
            product=self.product, starting_price=Decimal("50.00"), starts_at=timezone.now() - timedelta(hours=2),
            ends_at=timezone.now() - timedelta(minutes=1),
        )
        Bid.objects.create(auction=auction, buyer=self.buyer, amount=Decimal("60.00"))
        post.side_effect = [
            provider_response({"id": "order_auction_first", "amount": 6000, "currency": "INR"}),
            provider_response({"id": "order_auction_retry", "amount": 6000, "currency": "INR"}),
        ]
        get.return_value = provider_response({"count": 0, "items": []})
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            first = self.client.post(f"/api/commerce/auctions/{self.product.pk}/pay/", {}, format="json")
            cancelled = self.client.post("/api/commerce/payments/cancel/", {"checkout_id": first.data["checkout"]["id"]}, format="json")
            retry = self.client.post(f"/api/commerce/auctions/{self.product.pk}/pay/", {}, format="json")

        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(cancelled.data["status"], "cancelled")
        self.assertEqual(retry.status_code, status.HTTP_201_CREATED)
        self.assertEqual(retry.data["checkout"]["order_id"], "order_auction_retry")
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(RazorpayCheckout.objects.filter(status=RazorpayCheckout.Status.CANCELLED).count(), 1)

    @patch("commerce.services.requests.get")
    def test_invalid_checkout_signature_does_not_call_provider_or_mark_order_paid(self, get):
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), client_request_key="signature-check")
        OrderItem.objects.create(order=order, product=self.product, product_title=self.product.title, quantity=1, unit_price=self.product.price)
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, order=order, provider_order_id="order_match", amount_paise=2500, receipt="cb-test-signature",
        )
        with self.settings(RAZORPAY_KEY_ID="rzp_test", RAZORPAY_KEY_SECRET="test-secret"):
            response = self.client.post("/api/commerce/payments/verify/", {
                "checkout_id": checkout.pk, "razorpay_order_id": "order_match",
                "razorpay_payment_id": "pay_any", "razorpay_signature": "0" * 64,
            }, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(order.__class__.objects.get(pk=order.pk).status, Order.Status.PENDING_PAYMENT)
        get.assert_not_called()

    def test_normal_cart_and_buy_now_reject_auction_or_booking_products(self):
        self.product.purchase_mode = Product.PurchaseMode.AUCTION
        self.product.save(update_fields=["purchase_mode"])
        cart = self.client.post("/api/commerce/cart/items/", {"product_id": self.product.pk}, format="json")
        buy = self.client.post("/api/commerce/checkout/buy-now/", {"product_id": self.product.pk}, format="json")
        self.assertEqual(cart.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(buy.status_code, status.HTTP_409_CONFLICT)

    def test_bid_rules_reject_low_bids_and_accept_valid_bids(self):
        self.product.purchase_mode = Product.PurchaseMode.AUCTION
        self.product.save(update_fields=["purchase_mode"])
        auction = Auction.objects.create(
            product=self.product, starting_price=Decimal("50.00"), minimum_increment=Decimal("5.00"),
            starts_at=timezone.now() - timedelta(minutes=1), ends_at=timezone.now() + timedelta(minutes=5),
        )
        low = self.client.post(f"/api/commerce/auctions/{self.product.pk}/bid/", {"amount": "49"}, format="json")
        valid = self.client.post(f"/api/commerce/auctions/{self.product.pk}/bid/", {"amount": "50"}, format="json")
        too_low_next = self.client.post(f"/api/commerce/auctions/{self.product.pk}/bid/", {"amount": "54"}, format="json")
        self.assertEqual(low.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(valid.status_code, status.HTTP_201_CREATED)
        self.assertEqual(too_low_next.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(auction.bids.count(), 1)

    def test_auction_rejects_bids_after_close_and_only_winner_can_pay(self):
        self.product.purchase_mode = Product.PurchaseMode.AUCTION
        self.product.save(update_fields=["purchase_mode"])
        auction = Auction.objects.create(
            product=self.product, starting_price=Decimal("50.00"), starts_at=timezone.now() - timedelta(hours=2),
            ends_at=timezone.now() - timedelta(minutes=1),
        )
        winning_bid = Bid.objects.create(auction=auction, buyer=self.buyer, amount=Decimal("60.00"))
        late = self.client.post(f"/api/commerce/auctions/{self.product.pk}/bid/", {"amount": "70"}, format="json")
        self.client.force_authenticate(self.other_buyer)
        loser = self.client.post(f"/api/commerce/auctions/{self.product.pk}/pay/", {}, format="json")
        self.client.force_authenticate(self.buyer)
        with self.settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET=""):
            winner = self.client.post(f"/api/commerce/auctions/{self.product.pk}/pay/", {}, format="json")
        self.assertEqual(late.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(loser.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(winner.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(Order.objects.get().total_amount, winning_bid.amount)

    def test_booking_capacity_duplicate_and_payment_pending_behavior(self):
        self.product.purchase_mode = Product.PurchaseMode.BOOKING
        self.product.save(update_fields=["purchase_mode"])
        offer = BookingOffer.objects.create(product=self.product, booking_price=Decimal("10.00"), capacity=2, terms="One handmade item.")
        with self.settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET=""):
            first = self.client.post("/api/commerce/bookings/", {"product_id": self.product.pk, "quantity": 1}, format="json")
            duplicate = self.client.post("/api/commerce/bookings/", {"product_id": self.product.pk, "quantity": 1}, format="json")
            self.client.force_authenticate(self.other_buyer)
            over_capacity = self.client.post("/api/commerce/bookings/", {"product_id": self.product.pk, "quantity": 2}, format="json")
        self.assertEqual(first.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(first.data["code"], "razorpay_not_configured")
        self.assertEqual(Booking.objects.get().status, Booking.Status.PENDING_PAYMENT)
        self.assertEqual(duplicate.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(over_capacity.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(offer.bookings.count(), 1)

    def test_artisan_and_buyer_roles_are_separated_for_commerce_endpoints(self):
        self.client.force_authenticate(self.artisan)
        response = self.client.get("/api/commerce/cart/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.client.force_authenticate(self.buyer)
        response = self.client.get("/api/commerce/artisan/orders/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_artisan_order_list_excludes_orders_without_verified_payment(self):
        pending_order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"))
        OrderItem.objects.create(order=pending_order, product=self.product, product_title=self.product.title, quantity=1, unit_price=self.product.price)
        paid_order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("25.00"), status=Order.Status.PAYMENT_SUCCESSFUL)
        OrderItem.objects.create(
            order=paid_order, product=self.product, product_title=self.product.title, quantity=1,
            unit_price=self.product.price, fulfillment_status=OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL,
        )
        self.client.force_authenticate(self.artisan)

        response = self.client.get("/api/commerce/artisan/orders/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["order_id"], paid_order.pk)

    def test_mixed_artisan_order_tracks_fulfillment_per_owned_line(self):
        second_artisan = User.objects.create_user("second-maker@craft.test", "StrongPassphrase!274", role="artisan")
        second_product = Product.objects.create(
            owner=second_artisan, title="Woven Tray", description="Handmade tray", price=Decimal("15.00"), is_published=True,
        )
        order = Order.objects.create(buyer=self.buyer, total_amount=Decimal("40.00"), status=Order.Status.PAYMENT_SUCCESSFUL)
        own_line = OrderItem.objects.create(
            order=order, product=self.product, product_title=self.product.title, quantity=1,
            unit_price=self.product.price, fulfillment_status=OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL,
        )
        other_line = OrderItem.objects.create(
            order=order, product=second_product, product_title=second_product.title, quantity=1,
            unit_price=second_product.price, fulfillment_status=OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL,
        )
        self.client.force_authenticate(self.artisan)

        hidden = self.client.patch(f"/api/commerce/artisan/order-items/{other_line.pk}/status/", {"status": "processing"}, format="json")
        advanced = self.client.patch(f"/api/commerce/artisan/order-items/{own_line.pk}/status/", {"status": "processing"}, format="json")

        self.assertEqual(hidden.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(advanced.status_code, status.HTTP_200_OK)
        own_line.refresh_from_db()
        other_line.refresh_from_db()
        order.refresh_from_db()
        self.assertEqual(own_line.fulfillment_status, OrderItem.FulfillmentStatus.PROCESSING)
        self.assertEqual(other_line.fulfillment_status, OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL)
        self.assertEqual(order.status, Order.Status.PAYMENT_SUCCESSFUL)

        self.client.force_authenticate(second_artisan)
        second_advance = self.client.patch(f"/api/commerce/artisan/order-items/{other_line.pk}/status/", {"status": "processing"}, format="json")
        self.assertEqual(second_advance.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PROCESSING)

    def test_razorpay_failure_webhook_is_signature_checked_and_releases_booking_hold(self):
        self.product.purchase_mode = Product.PurchaseMode.BOOKING
        self.product.save(update_fields=["purchase_mode"])
        offer = BookingOffer.objects.create(product=self.product, booking_price=Decimal("10.00"), capacity=2)
        booking = Booking.objects.create(
            buyer=self.buyer, offer=offer, quantity=1, amount=Decimal("10.00"),
            checkout_expires_at=timezone.now() + timedelta(minutes=20),
        )
        checkout = RazorpayCheckout.objects.create(
            buyer=self.buyer, booking=booking, provider_order_id="order_failed", amount_paise=1000, receipt="cb-test-hook-fail",
        )
        body = json.dumps({"event": "payment.failed", "payload": {"payment": {"entity": {
            "id": "pay_failed", "order_id": "order_failed", "amount": 1000, "currency": "INR",
        }}}}, separators=(",", ":")).encode()
        signature = hmac.new(b"webhook-secret", body, hashlib.sha256).hexdigest()
        with self.settings(RAZORPAY_WEBHOOK_SECRET="webhook-secret"):
            response = self.client.generic("POST", "/api/commerce/payments/webhook/", body, content_type="application/json", HTTP_X_RAZORPAY_SIGNATURE=signature)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Booking.objects.get(pk=booking.pk).status, Booking.Status.PAYMENT_FAILED)
        self.assertEqual(RazorpayCheckout.objects.get(pk=checkout.pk).status, RazorpayCheckout.Status.FAILED)


class CommercePurchaseModeConfigurationTests(APITestCase):
    def setUp(self):
        self.artisan = User.objects.create_user("auction-maker@craft.test", "StrongPassphrase!274", role="artisan")
        self.product = Product.objects.create(owner=self.artisan, title="Vase", description="Vase", price="100", purchase_mode="auction")
        self.client.force_authenticate(self.artisan)

    def test_artisan_configures_auction_terms_before_publish(self):
        start = timezone.now() - timedelta(minutes=1)
        end = timezone.now() + timedelta(days=1)
        response = self.client.put(f"/api/commerce/products/{self.product.pk}/auction/", {
            "starting_price": "80.00", "minimum_increment": "5.00", "starts_at": start.isoformat(), "ends_at": end.isoformat(),
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Auction.objects.get(product=self.product).starting_price, Decimal("80.00"))

    def test_owner_scoping_prevents_other_artisan_auction_edits(self):
        other = User.objects.create_user("other-maker@craft.test", "StrongPassphrase!274", role="artisan")
        self.client.force_authenticate(other)
        response = self.client.put(f"/api/commerce/products/{self.product.pk}/auction/", {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
