# Buyer purchasing guide

## Normal purchases

1. Sign in as a customer and open a published product in the marketplace.
2. Use **Buy now** to start checkout immediately, or add a normal-mode product to the cart and check out the cart later.
3. Django reads the price and stock from the database, creates a pending order snapshot, and creates a Razorpay order. The browser never supplies a trusted price.
4. Complete or close Razorpay Checkout. Django verifies the returned signature and checks the provider's payment state before confirming the purchase.
5. Review the result at `/buyer/purchases`. A pending checkout is still pending; it is not treated as paid.

The cart supports quantity changes and removal. Checkout uses an idempotency key to avoid duplicate order creation on retries. Stock is reserved/adjusted only according to the existing commerce service's verified checkout flow. A successful, captured payment is required before fulfillment begins.

## Relevant API

All routes use the Django JWT already used by the app.

```http
POST /api/commerce/checkout/buy-now/
Authorization: Bearer <Django access token>
Idempotency-Key: <unique value>
Content-Type: application/json

{"product_id": 42, "quantity": 1}
```

The endpoint returns the local order plus a checkout object with a public Razorpay `key_id`, provider `order_id`, `amount` in paise, `currency`, local checkout `id`, and `mode`. It does not return the server secret. Use `POST /api/commerce/checkout/cart/` for a cart.

## Buyer dashboard

The existing React route `/buyer/purchases` shows the cart, normal orders, bookings, active bids, auction wins, and current payment/fulfillment states. The API scopes each record to the authenticated buyer. The artisan sales workspace is `/artisan/sales`.

## Limitations

An order is not a shipment/tracking integration. External sales channels are not automatically published by this workflow. Payment success depends on provider verification/webhooks and the configured capture behavior. See [RAZORPAY_TEST_MODE_GUIDE.md](RAZORPAY_TEST_MODE_GUIDE.md) before testing checkout.
