from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP
import hashlib
import hmac
import uuid
from datetime import timedelta

import requests
from django.conf import settings
from django.db import IntegrityError, transaction
from django.db.models import Q, Sum
from django.utils import timezone

from products.models import Product
from .models import Auction, Bid, Booking, BookingOffer, Cart, CartItem, Order, OrderItem, RazorpayCheckout


class CommerceError(Exception):
    def __init__(self, code: str, message: str, status_code: int = 400):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


def _require_razorpay():
    if settings.RAZORPAY_MODE == "live" and not settings.RAZORPAY_LIVE_ENABLED:
        raise CommerceError(
            "razorpay_live_disabled",
            "Live payments are disabled for CraftBridge. Use Test Mode until the owner approves live activation.",
            503,
        )
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        raise CommerceError(
            "razorpay_not_configured",
            "Online checkout is not configured yet. Please contact CraftBridge support; your cart or booking has been retained.",
            503,
        )


def _provider_error(response=None, *, timeout=False):
    if timeout:
        return CommerceError("razorpay_timeout", "Razorpay did not respond in time. Your purchase remains pending; retry checkout shortly.", 503)
    if response is not None and response.status_code == 429:
        return CommerceError("razorpay_rate_limited", "Razorpay is receiving too many requests. Retry checkout shortly.", 429)
    if response is not None and response.status_code in {401, 403}:
        return CommerceError("razorpay_credentials_invalid", "Razorpay rejected the server credentials. Contact CraftBridge support.", 503)
    return CommerceError("razorpay_unavailable", "Razorpay checkout is temporarily unavailable. Your purchase remains pending; retry shortly.", 503)


def _provider_json(response):
    if response.status_code >= 400:
        raise _provider_error(response)
    try:
        payload = response.json()
    except (ValueError, AttributeError):
        raise CommerceError("razorpay_invalid_response", "Razorpay returned an invalid response. Retry checkout shortly.", 502) from None
    if not isinstance(payload, dict):
        raise CommerceError("razorpay_invalid_response", "Razorpay returned an invalid response. Retry checkout shortly.", 502)
    return payload


def _as_paise(amount: Decimal) -> int:
    rounded = (amount * Decimal("100")).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    paise = int(rounded)
    if paise < 1 or paise > 100_000_000:
        raise CommerceError("invalid_purchase_amount", "The purchase total is outside the supported payment range.", 400)
    return paise


def _available_stock(product: Product, *, now=None) -> int:
    now = now or timezone.now()
    reserved = OrderItem.objects.filter(
        product=product,
        order__status=Order.Status.PENDING_PAYMENT,
    ).filter(
        Q(order__checkout_expires_at__isnull=True) | Q(order__checkout_expires_at__gt=now),
    ).aggregate(total=Sum("quantity"))["total"] or 0
    return max(0, product.stock_quantity - reserved)


def create_order(*, buyer, product_quantities, request_key: str = "", auction_winner: bool = False):
    """Create a price-snapshotted order, reserving stock until checkout expires."""
    if request_key and (len(request_key) > 128 or any(not (c.isalnum() or c in "._:-") for c in request_key)):
        raise CommerceError("invalid_idempotency_key", "The checkout request key is invalid.", 400)
    request_key = request_key or uuid.uuid4().hex
    normalized = [(int(product_id), int(quantity), price_override) for product_id, quantity, price_override in product_quantities]
    if not normalized:
        raise CommerceError("empty_cart", "Your cart has no products to check out.", 400)
    if any(quantity < 1 or quantity > 99 for _, quantity, _ in normalized):
        raise CommerceError("invalid_quantity", "Choose a quantity between 1 and 99.", 400)

    with transaction.atomic():
        previous = Order.objects.filter(buyer=buyer, client_request_key=request_key).first()
        if previous:
            return previous
        products = {
            product.pk: product
            for product in Product.objects.select_for_update().filter(pk__in=sorted({row[0] for row in normalized})).order_by("pk")
        }
        if len(products) != len({row[0] for row in normalized}):
            raise CommerceError("product_unavailable", "One or more products are no longer available.", 404)

        totals = []
        for product_id, quantity, override_price in normalized:
            product = products[product_id]
            if not product.is_published:
                raise CommerceError("product_unavailable", f"{product.title} is no longer available.", 409)
            if product.purchase_mode == Product.PurchaseMode.AUCTION and not auction_winner:
                raise CommerceError("special_purchase_required", "This product must be purchased using its auction or booking flow.", 409)
            if auction_winner and product.purchase_mode != Product.PurchaseMode.AUCTION:
                raise CommerceError("auction_only", "The winning bid is not for an auction product.", 409)
            if product.purchase_mode == Product.PurchaseMode.BOOKING:
                raise CommerceError("booking_only", "Booking offers must use the booking flow.", 409)
            if _available_stock(product) < quantity:
                raise CommerceError("insufficient_stock", f"Only {_available_stock(product)} units of {product.title} are available.", 409)
            price = Decimal(override_price) if override_price is not None else product.price
            totals.append((product, quantity, price))

        total = sum((price * quantity for _, quantity, price in totals), Decimal("0.00")).quantize(Decimal("0.01"))
        order = Order.objects.create(
            buyer=buyer,
            total_amount=total,
            status=Order.Status.PENDING_PAYMENT,
            checkout_expires_at=None if auction_winner else timezone.now() + timedelta(minutes=20),
            client_request_key=request_key,
        )
        OrderItem.objects.bulk_create([
            OrderItem(order=order, product=product, product_title=product.title, quantity=quantity, unit_price=price)
            for product, quantity, price in totals
        ])
        return order


def create_booking(*, buyer, offer_id: int, quantity: int):
    if quantity < 1 or quantity > 99:
        raise CommerceError("invalid_quantity", "Choose a quantity between 1 and 99.", 400)
    with transaction.atomic():
        offer = BookingOffer.objects.select_for_update().select_related("product").filter(
            pk=offer_id, active=True, product__is_published=True, product__purchase_mode=Product.PurchaseMode.BOOKING,
        ).first()
        if not offer:
            raise CommerceError("booking_unavailable", "This booking offer is no longer available.", 404)
        now = timezone.now()
        Booking.objects.filter(
            buyer=buyer, offer=offer, status=Booking.Status.PENDING_PAYMENT, checkout_expires_at__lte=now,
        ).update(status=Booking.Status.EXPIRED, updated_at=now)
        if Booking.objects.filter(buyer=buyer, offer=offer, status__in=[Booking.Status.PENDING_PAYMENT, Booking.Status.CONFIRMED]).exists():
            raise CommerceError("duplicate_booking", "You already have a pending or confirmed booking for this offer.", 409)
        if offer.capacity is not None:
            booked = offer.bookings.filter(status=Booking.Status.CONFIRMED).aggregate(total=Sum("quantity"))["total"] or 0
            pending = offer.bookings.filter(
                status=Booking.Status.PENDING_PAYMENT, checkout_expires_at__gt=now,
            ).aggregate(total=Sum("quantity"))["total"] or 0
            remaining = offer.capacity - booked - pending
            if quantity > remaining:
                raise CommerceError("booking_capacity_unavailable", f"Only {max(remaining, 0)} booking slots remain.", 409)
        booking = Booking.objects.create(
            buyer=buyer,
            offer=offer,
            quantity=quantity,
            amount=(offer.booking_price * quantity).quantize(Decimal("0.01")),
            status=Booking.Status.PENDING_PAYMENT,
            checkout_expires_at=now + timedelta(minutes=20),
        )
        return booking


def _create_provider_order(checkout: RazorpayCheckout) -> RazorpayCheckout:
    _require_razorpay()
    failure = None
    with transaction.atomic():
        locked = RazorpayCheckout.objects.select_for_update().get(pk=checkout.pk)
        if locked.provider_order_id:
            return locked
        try:
            response = requests.post(
                f"{settings.RAZORPAY_API_BASE_URL}/orders",
                auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET),
                json={
                    "amount": locked.amount_paise,
                    "currency": locked.currency,
                    "receipt": locked.receipt,
                    "notes": {"craftbridge_checkout_id": str(locked.pk)},
                },
                timeout=15,
            )
        except requests.Timeout:
            failure = _provider_error(timeout=True)
        except requests.RequestException:
            failure = _provider_error()
        else:
            try:
                payload = _provider_json(response)
            except CommerceError as error:
                failure = error
            else:
                provider_order_id = payload.get("id")
                if not isinstance(provider_order_id, str) or not provider_order_id or payload.get("amount") != locked.amount_paise or payload.get("currency") != locked.currency:
                    failure = CommerceError("razorpay_invalid_response", "Razorpay returned an order with unexpected payment details.", 502)
                else:
                    locked.provider_order_id = provider_order_id
                    locked.status = RazorpayCheckout.Status.PENDING
                    locked.save(update_fields=["provider_order_id", "status", "updated_at"])
        if failure:
            locked.status = RazorpayCheckout.Status.FAILED
            locked.save(update_fields=["status", "updated_at"])
    if failure:
        raise failure
    return locked


def create_checkout(*, buyer, order: Order | None = None, booking: Booking | None = None):
    if bool(order) == bool(booking):
        raise CommerceError("invalid_checkout_target", "A checkout must refer to one order or one booking.", 400)
    _require_razorpay()
    attempt = None
    expired_message = None
    with transaction.atomic():
        if order:
            locked = Order.objects.select_for_update().get(pk=order.pk, buyer=buyer)
            if locked.status not in {Order.Status.PENDING_PAYMENT, Order.Status.PAYMENT_FAILED}:
                raise CommerceError("order_not_payable", "This order is no longer awaiting payment.", 409)
            if locked.checkout_expires_at and locked.checkout_expires_at <= timezone.now():
                locked.status = Order.Status.EXPIRED
                locked.save(update_fields=["status", "updated_at"])
                expired_message = "This checkout expired. Start a new purchase from the marketplace."
            else:
                locked.status = Order.Status.PENDING_PAYMENT
                locked.save(update_fields=["status", "updated_at"])
                amount = _as_paise(locked.total_amount)
                attempt = locked.payment_attempts.filter(status=RazorpayCheckout.Status.PENDING).first()
                if attempt is None:
                    attempt = RazorpayCheckout.objects.create(
                        buyer=buyer, order=locked, amount_paise=amount, currency=locked.currency,
                        receipt=f"cb-{uuid.uuid4().hex}",
                    )
        else:
            locked = Booking.objects.select_for_update().select_related("offer").get(pk=booking.pk, buyer=buyer)
            if locked.status not in {Booking.Status.PENDING_PAYMENT, Booking.Status.PAYMENT_FAILED}:
                raise CommerceError("booking_not_payable", "This booking is no longer awaiting payment.", 409)
            if locked.checkout_expires_at and locked.checkout_expires_at <= timezone.now():
                locked.status = Booking.Status.EXPIRED
                locked.save(update_fields=["status", "updated_at"])
                expired_message = "This booking checkout expired. Create a new booking."
            else:
                locked.status = Booking.Status.PENDING_PAYMENT
                locked.save(update_fields=["status", "updated_at"])
                attempt = locked.payment_attempts.filter(status=RazorpayCheckout.Status.PENDING).first()
                if attempt is None:
                    attempt = RazorpayCheckout.objects.create(
                        buyer=buyer, booking=locked, amount_paise=_as_paise(locked.amount), currency="INR",
                        receipt=f"cb-{uuid.uuid4().hex}",
                    )
    if expired_message:
        raise CommerceError("checkout_expired", expired_message, 409)
    return _create_provider_order(attempt)


def _payment_signature(order_id: str, payment_id: str) -> str:
    payload = f"{order_id}|{payment_id}".encode("utf-8")
    return hmac.new(settings.RAZORPAY_KEY_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()


def _set_purchase_paid(checkout: RazorpayCheckout, payment_id: str):
    if checkout.status == RazorpayCheckout.Status.CAPTURED:
        return
    if checkout.order_id:
        order = Order.objects.select_for_update().get(pk=checkout.order_id)
        order.items.update(fulfillment_status=OrderItem.FulfillmentStatus.PAYMENT_SUCCESSFUL)
        for line in order.items.select_related("product").all():
            if line.product_id:
                product = Product.objects.select_for_update().get(pk=line.product_id)
                if product.stock_quantity >= line.quantity:
                    product.stock_quantity -= line.quantity
                    product.save(update_fields=["stock_quantity", "updated_at"])
        order.status = Order.Status.PAYMENT_SUCCESSFUL
        order.save(update_fields=["status", "updated_at"])
        cart = Cart.objects.filter(buyer=order.buyer).first()
        if cart:
            for line in order.items.all():
                cart_item = CartItem.objects.filter(cart=cart, product_id=line.product_id).first()
                if cart_item:
                    if cart_item.quantity <= line.quantity:
                        cart_item.delete()
                    else:
                        cart_item.quantity -= line.quantity
                        cart_item.save(update_fields=["quantity", "updated_at"])
    else:
        Booking.objects.select_for_update().filter(pk=checkout.booking_id).update(
            status=Booking.Status.CONFIRMED, updated_at=timezone.now(),
        )
    checkout.status = RazorpayCheckout.Status.CAPTURED
    checkout.provider_payment_id = payment_id
    checkout.save(update_fields=["status", "provider_payment_id", "updated_at"])


def _set_purchase_failed(checkout: RazorpayCheckout):
    if checkout.status == RazorpayCheckout.Status.CAPTURED:
        return
    checkout.status = RazorpayCheckout.Status.FAILED
    checkout.save(update_fields=["status", "updated_at"])
    if checkout.order_id:
        Order.objects.filter(pk=checkout.order_id, status=Order.Status.PENDING_PAYMENT).update(
            status=Order.Status.PAYMENT_FAILED, updated_at=timezone.now(),
        )
    elif checkout.booking_id:
        Booking.objects.filter(pk=checkout.booking_id, status=Booking.Status.PENDING_PAYMENT).update(
            status=Booking.Status.PAYMENT_FAILED, updated_at=timezone.now(),
        )


def cancel_checkout_if_unpaid(*, buyer, checkout_id: int):
    """Cancel a dismissed checkout only when Razorpay confirms no live payment exists."""
    _require_razorpay()
    checkout = RazorpayCheckout.objects.filter(pk=checkout_id, buyer=buyer).first()
    if not checkout:
        raise CommerceError("checkout_not_found", "This payment checkout is unavailable.", 404)
    if checkout.status == RazorpayCheckout.Status.CAPTURED:
        return "captured"
    if checkout.status == RazorpayCheckout.Status.FAILED:
        return "failed"
    if checkout.status == RazorpayCheckout.Status.CANCELLED:
        return "cancelled"
    if not checkout.provider_order_id:
        raise CommerceError("checkout_not_ready", "Payment is still being initialized. Its status remains pending.", 409)

    try:
        response = requests.get(
            f"{settings.RAZORPAY_API_BASE_URL}/orders/{checkout.provider_order_id}/payments",
            auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET),
            timeout=15,
        )
    except requests.Timeout:
        raise _provider_error(timeout=True) from None
    except requests.RequestException:
        raise _provider_error() from None
    payload = _provider_json(response)
    payments = payload.get("items")
    if not isinstance(payments, list):
        raise CommerceError("razorpay_invalid_response", "Razorpay returned an invalid payment status. The purchase remains pending.", 502)
    has_live_or_successful_payment = any(
        not isinstance(payment, dict) or payment.get("status") != "failed"
        for payment in payments
    )
    if has_live_or_successful_payment:
        return "pending"

    with transaction.atomic():
        locked = RazorpayCheckout.objects.select_for_update().get(pk=checkout.pk)
        if locked.status == RazorpayCheckout.Status.CAPTURED:
            return "captured"
        if locked.status == RazorpayCheckout.Status.FAILED:
            return "failed"
        if locked.status == RazorpayCheckout.Status.CANCELLED:
            return "cancelled"
        locked.status = RazorpayCheckout.Status.CANCELLED
        locked.save(update_fields=["status", "updated_at"])
        if locked.order_id:
            order = Order.objects.select_for_update().get(pk=locked.order_id)
            is_auction_purchase = order.items.filter(product__purchase_mode=Product.PurchaseMode.AUCTION).exists()
            if not is_auction_purchase:
                Order.objects.filter(pk=order.pk, status__in=[Order.Status.PENDING_PAYMENT, Order.Status.PAYMENT_FAILED]).update(
                    status=Order.Status.CANCELLED, updated_at=timezone.now(),
                )
        elif locked.booking_id:
            Booking.objects.filter(pk=locked.booking_id, status__in=[Booking.Status.PENDING_PAYMENT, Booking.Status.PAYMENT_FAILED]).update(
                status=Booking.Status.CANCELLED, updated_at=timezone.now(),
            )
    return "cancelled"


def verify_checkout(*, buyer, checkout_id: int, order_id: str, payment_id: str, signature: str):
    _require_razorpay()
    checkout = RazorpayCheckout.objects.filter(pk=checkout_id, buyer=buyer).first()
    if not checkout or checkout.status == RazorpayCheckout.Status.FAILED:
        raise CommerceError("checkout_not_found", "This payment checkout is unavailable.", 404)
    if checkout.provider_order_id != order_id:
        raise CommerceError("payment_order_mismatch", "The payment does not match this checkout.", 400)
    expected = _payment_signature(order_id, payment_id)
    if not hmac.compare_digest(expected, signature):
        raise CommerceError("invalid_payment_signature", "Razorpay could not verify this payment. The purchase remains pending.", 400)
    if checkout.status == RazorpayCheckout.Status.CAPTURED:
        if checkout.provider_payment_id != payment_id:
            raise CommerceError("payment_already_completed", "A different payment has already completed this checkout.", 409)
        return checkout, "captured"
    try:
        response = requests.get(
            f"{settings.RAZORPAY_API_BASE_URL}/payments/{payment_id}",
            auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET), timeout=15,
        )
    except requests.Timeout:
        raise _provider_error(timeout=True) from None
    except requests.RequestException:
        raise _provider_error() from None
    payment = _provider_json(response)
    if payment.get("order_id") != order_id or payment.get("amount") != checkout.amount_paise or payment.get("currency") != checkout.currency:
        raise CommerceError("payment_details_mismatch", "Razorpay payment details do not match the purchase amount.", 400)
    if payment.get("status") == "failed":
        with transaction.atomic():
            locked = RazorpayCheckout.objects.select_for_update().get(pk=checkout.pk)
            _set_purchase_failed(locked)
        return checkout, "failed"
    if payment.get("status") != "captured" or payment.get("captured") is not True:
        return checkout, "pending"
    with transaction.atomic():
        locked = RazorpayCheckout.objects.select_for_update().get(pk=checkout.pk)
        _set_purchase_paid(locked, payment_id)
    return locked, "captured"


def process_razorpay_webhook(*, body: bytes, signature: str):
    if not settings.RAZORPAY_WEBHOOK_SECRET:
        raise CommerceError("razorpay_webhook_not_configured", "Razorpay webhooks are not configured.", 503)
    expected = hmac.new(settings.RAZORPAY_WEBHOOK_SECRET.encode("utf-8"), body, hashlib.sha256).hexdigest()
    if not signature or not hmac.compare_digest(expected, signature):
        raise CommerceError("invalid_webhook_signature", "The Razorpay webhook signature is invalid.", 400)
    import json
    try:
        payload = json.loads(body)
    except (ValueError, TypeError):
        raise CommerceError("invalid_webhook_payload", "The Razorpay webhook payload is invalid.", 400) from None
    event = payload.get("event") if isinstance(payload, dict) else None
    entity = payload.get("payload", {}).get("payment", {}).get("entity", {}) if isinstance(payload, dict) else {}
    if event not in {"payment.captured", "payment.failed"} or not isinstance(entity, dict):
        return {"processed": False, "reason": "event_not_handled"}
    provider_order_id = entity.get("order_id")
    payment_id = entity.get("id")
    checkout = RazorpayCheckout.objects.filter(provider_order_id=provider_order_id).first()
    if not checkout:
        return {"processed": False, "reason": "checkout_not_found"}
    if entity.get("amount") != checkout.amount_paise or entity.get("currency") != checkout.currency:
        raise CommerceError("webhook_payment_mismatch", "The webhook payment does not match its checkout.", 400)
    with transaction.atomic():
        locked = RazorpayCheckout.objects.select_for_update().get(pk=checkout.pk)
        if event == "payment.captured":
            if not isinstance(payment_id, str) or not payment_id:
                raise CommerceError("invalid_webhook_payload", "The captured payment ID is missing.", 400)
            _set_purchase_paid(locked, payment_id)
        else:
            _set_purchase_failed(locked)
    return {"processed": True, "status": "captured" if event == "payment.captured" else "failed"}
