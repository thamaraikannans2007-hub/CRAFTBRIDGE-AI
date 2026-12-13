# CraftBridge Buyer Purchasing Workflow

## Scope

This adds one commerce workflow to the existing marketplace for normal products, auctions, and booking offers. Existing Django JWT authentication, product records, marketplace routes, and the React Router setup remain in use. `Product.purchase_mode` defaults to `normal`, so existing products keep their current purchase behavior.

## Purchase modes

| Mode | Marketplace actions | Server behavior |
|---|---|---|
| Normal | Buy Now, Add to Cart | Price is read from the product row. Cart quantity and stock are checked at checkout. |
| Auction | Bid Now; winner gets Pay Now after close | The server enforces start/end times and minimum increments. Only the highest bidder can create the winning order. |
| Booking | Book Now | The server snapshots the configured booking price and enforces capacity and duplicate-booking rules. |

The product studio configures auction start price, increment, and closing time, or booking price, optional capacity, and terms. Special product modes require their matching configuration before the existing publish action accepts them. The public marketplace only displays controls that apply to that product's mode.

## Buyer flow

1. A customer opens a published marketplace product.
2. The customer chooses a mode-specific action. Normal products can go directly to checkout or into the buyer's cart.
3. Django creates a price-snapshotted order or a pending booking and creates the Razorpay order using the database price.
4. React opens Razorpay Checkout with the server-created order ID and public key ID.
5. React sends the returned payment identifiers and signature to Django. Django checks the signature and verifies the Razorpay payment's order, amount, currency, and captured status before changing purchase state.
6. The buyer dashboard shows the cart, orders, bookings, bids, winning auctions, and payment states. A cart is only cleared for quantities covered by a verified payment.

Closing Razorpay's window invokes a server-side status check. Django marks the checkout cancelled only when Razorpay reports no payment or only failed attempts. An authorized/in-progress payment, or a provider/network error, remains pending. This protects against declaring a payment cancelled while it may still complete.

## Artisan flow

Artisans can configure the sale format from the existing product studio and use the new Sales & bookings view to see paid product order lines, booking requests, auction bids, and winners. Order lines have their own fulfillment state so two artisans in the same cart checkout cannot advance each other's products. The buyer's overall order becomes Processing or Delivered when all of its lines reach that state.

## API routes

All routes are under `/api/commerce/` and use the existing Django authentication and role permissions unless noted.

| Route | Access | Purpose |
|---|---|---|
| `GET /cart/` | Customer | Read the current cart. |
| `POST /cart/items/` | Customer | Add a published normal product; an existing row is quantity-merged. |
| `PATCH /cart/items/{item_id}/`, `DELETE /cart/items/{item_id}/` | Owning customer | Update or remove a cart line. |
| `POST /checkout/buy-now/`, `POST /checkout/cart/` | Customer | Create a server-priced order and Razorpay checkout. |
| `GET /orders/`, `POST /orders/{order_id}/checkout/` | Customer | Read orders or retry an eligible checkout. |
| `GET /bookings/`, `POST /bookings/` | Customer | Read or reserve booking capacity and start checkout. |
| `POST /bookings/{booking_id}/checkout/` | Owning customer | Retry an eligible booking checkout. |
| `GET /auctions/{product_id}/bids/` | Public | Read auction status and masked bid history. |
| `POST /auctions/{product_id}/bid/` | Customer | Place a server-validated bid. |
| `POST /auctions/{product_id}/pay/` | Winning customer | Create or resume the winner's checkout after close. |
| `PUT /products/{product_id}/auction/` | Owning artisan | Configure an unpublished auction before bids exist. |
| `PUT /products/{product_id}/booking-offer/` | Owning artisan | Configure an unpublished booking offer. |
| `GET /buyer/dashboard/` | Customer | Read all buyer commerce data. |
| `GET /artisan/orders/`, `GET /artisan/bookings/`, `GET /artisan/auctions/` | Artisan | Read the artisan's sales and marketplace activity. |
| `PATCH /artisan/order-items/{item_id}/status/` | Owning artisan | Advance only that artisan's paid order line. |
| `POST /payments/verify/`, `POST /payments/cancel/` | Customer | Verify a provider payment or reconcile a dismissed checkout. |
| `POST /payments/webhook/` | Razorpay | Verify and process `payment.captured` and `payment.failed` events. |

Example normal checkout request:

```http
POST /api/commerce/checkout/buy-now/
Authorization: Bearer <Django JWT>
Idempotency-Key: <unique request key>
Content-Type: application/json

{"product_id": 42, "quantity": 1}
```

The client does not supply a trusted price. The response includes the order snapshot and a checkout object containing the Razorpay public `key_id`, provider `order_id`, amount in paise, currency, local checkout ID, and `mode` (`test` or `live`). It never includes the Razorpay secret. Test mode is the default; live checkout remains blocked until the owner explicitly enables it.

## Data and migrations

Commerce data is stored through Django ORM models in `backend/commerce/models.py`: `Cart`, `CartItem`, `Order`, `OrderItem`, `Auction`, `Bid`, `BookingOffer`, `Booking`, and `RazorpayCheckout`. Existing `Product` rows get a `purchase_mode` field defaulting to normal. Orders retain product title and price snapshots. Checkout captures update stock once; the order item fulfillment status is tracked per artisan.

Generated migrations:

- `backend/products/migrations/0009_product_purchase_mode.py`
- `backend/commerce/migrations/0001_initial.py`
- `backend/commerce/migrations/0002_orderitem_fulfillment_status.py`
- `backend/commerce/migrations/0003_alter_razorpaycheckout_status.py`
- `backend/accounts/migrations/0004_user_is_demo_account_and_more.py`

They have been exercised by the isolated SQLite Django test database and migration drift check. They have **not** been applied to Supabase. Review the plan against the intended production database before applying migrations.

The login page has optional seven-day, time-windowed buyer demo accounts; these are provisioned only by the guarded management command described in [REVIEWER_DEMO_LOGIN_GUIDE.md](REVIEWER_DEMO_LOGIN_GUIDE.md). They are currently disabled and were not provisioned in Supabase.

## Local verification

From `backend/` with its virtual environment active:

```powershell
python manage.py check --settings=config.test_settings
python manage.py makemigrations --check --dry-run --settings=config.test_settings
python manage.py test --settings=config.test_settings
```

From `frontend/`:

```powershell
npm ci
npm run build
```

`package.json` currently defines no frontend test command. The production TypeScript/Vite build is the frontend check performed for this change.

## Operational caveats

- Live checkout requires Razorpay credentials in the backend host. When absent, checkout returns a safe 503 and does not mark a purchase paid.
- Payments are only considered successful after a captured status is confirmed. Configure automatic capture in the Razorpay dashboard and configure the webhook described in [RAZORPAY_INTEGRATION_REPORT.md](RAZORPAY_INTEGRATION_REPORT.md).
- No production migrations, data changes, Git push, or deployment were performed.
