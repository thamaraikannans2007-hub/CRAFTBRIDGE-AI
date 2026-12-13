# Razorpay Integration Report

## Implemented

- Django creates Razorpay Orders from prices read from PostgreSQL. Amounts are converted to paise server-side; client-supplied amounts are ignored.
- The React application loads Razorpay Standard Checkout and receives only the public Key ID, provider order ID, amount, and currency.
- Django verifies the Checkout HMAC signature, then retrieves the payment from Razorpay and checks the associated order ID, amount, currency, and captured state before confirming an order or booking.
- The webhook endpoint validates the HMAC SHA-256 signature over the original request body before parsing it. `payment.captured` and `payment.failed` are processed idempotently against the local checkout.
- Closing Checkout asks Django to query the payments for that provider order. No payment/all failed becomes cancelled; an authorized/in-progress payment remains pending. A provider timeout or malformed response is reported without falsely changing the purchase state.
- Provider timeouts, rate limits, invalid credentials, malformed responses, and unconfigured credentials return safe user-facing errors. Credentials are not logged or sent to React.

## Configuration

The backend reads these variables in `backend/config/settings.py`; the blank names are documented in `backend/.env.example`:

| Variable | Use |
|---|---|
| `RAZORPAY_MODE` | `test` by default. `live` requires the separate explicit live enable flag. |
| `RAZORPAY_LIVE_ENABLED` | Defaults to `false`; blocks live checkout unless the owner explicitly enables it. |
| `RAZORPAY_TEST_KEY_ID` | Public Test Mode Checkout key ID; returned to the browser only in the checkout response. |
| `RAZORPAY_TEST_KEY_SECRET` | Server-only Test Mode Basic Auth and signature verification. |
| `RAZORPAY_TEST_WEBHOOK_SECRET` | Server-only Test Mode webhook verification. |
| `RAZORPAY_LIVE_KEY_ID` | Live public key ID; selected only for enabled Live Mode. |
| `RAZORPAY_LIVE_KEY_SECRET` | Server-only Live Mode API/signature secret. |
| `RAZORPAY_LIVE_WEBHOOK_SECRET` | Server-only Live Mode webhook secret. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Backward-compatible Test Mode fallback only. |
| `RAZORPAY_API_BASE_URL` | HTTPS API base, defaulting to `https://api.razorpay.com/v1`. |

No Razorpay Test Mode credentials are configured in the current local backend environment, so the real checkout popup and provider requests could not be run here. No provider call was made. Set **Test Mode** key values in Render's secret environment first, then perform a test checkout. Live Mode stays disabled by default; its separate credentials are selected only after the owner enables it. Never use `VITE_*` variables for these keys.

Configure a Razorpay webhook URL:

```text
https://craftbridge-ai.onrender.com/api/commerce/payments/webhook/
```

Subscribe to `payment.captured` and `payment.failed`. Set the matching webhook secret as `RAZORPAY_WEBHOOK_SECRET`. Confirm automatic payment capture is enabled: order fulfillment is intentionally gated on a captured payment, not merely an authorized one. Razorpay's [Standard Checkout signature guidance](https://d6xcmfyh68wv8.cloudfront.net/docs/payments/third-party-validation/) describes server-side signature verification; its [Orders API documentation](https://hdfcbank-collectnow-docs.razorpay.com/api/orders/fetch-with-id/) documents currency subunit amounts and order fields.

## Endpoints

- `POST /api/commerce/checkout/buy-now/`
- `POST /api/commerce/checkout/cart/`
- `POST /api/commerce/bookings/`
- `POST /api/commerce/auctions/{product_id}/pay/`
- `POST /api/commerce/payments/verify/`
- `POST /api/commerce/payments/cancel/`
- `POST /api/commerce/payments/webhook/`

The frontend payment callback is verified by `/payments/verify/`. The webhook is the recovery path for completed payments when the user closes the browser or the frontend callback is interrupted. Repeated captured callbacks do not decrement stock twice.

## Verification results

- Backend regression suite: **153 tests passed** using `config.test_settings` and isolated SQLite.
- Reviewer/commerce focus: **33 tests passed**, including windowed reviewer JWT access, buyer data scoping, Test Mode response metadata, and a regression test that proves Live Mode is blocked by default.
- Django system check: **passed** with no issues.
- Migration drift check: **no changes detected** using test settings.
- Frontend production build: **passed** (`tsc -b` and Vite).
- Frontend test command: none is defined in `frontend/package.json`.
- Real Razorpay Test Mode payment: **not run** because Test Mode credentials are absent. Live Mode is disabled and was not attempted.

## Release steps still required

1. Add all four Razorpay variables in Render. Store the secret and webhook secret as protected backend environment values.
2. Configure the webhook URL and event subscriptions in the Razorpay dashboard for the same Test or Live mode as the keys.
3. Ensure the backend is reachable over HTTPS and test successful, failed, dismissed, and pending checkout cases in Test Mode.
4. Review and apply the generated migrations to Supabase as a deliberate deployment step. No database migration was applied by this task.
5. Keep Live Mode disabled unless the owner gives separate explicit approval. Only after the test flow, capture setting, webhook, and refund/support procedures are confirmed may the owner configure live credentials and set `RAZORPAY_LIVE_ENABLED=true`.

No Git commit, push, or deployment was performed.
