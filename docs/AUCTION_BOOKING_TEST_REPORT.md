# Auction and Booking Test Report

## Coverage

The Django commerce test suite covers:

- Auction start/end handling, minimum bid rules, bid history, only-winner checkout, owner-scoped configuration, and normal purchase rejection for auction products.
- Booking price snapshot, optional capacity, capacity exhaustion, duplicate pending/confirmed bookings, and pending payment behavior.
- Buyer/artisan role separation, object ownership, server-priced orders, and retry-safe checkout state.
- Payment states: captured, authorized/pending, failed, and dismissed checkout cancellation. A dismissal is cancelled only when Razorpay's server API reports no successful or live payment.
- Order inventory decrement and cart clearing only after verified captured payment.
- Per-order-line artisan fulfillment so a seller cannot update another seller's item in a combined cart order.
- Paid order filtering from artisan sales.

Provider calls are mocked in automated tests; they do not create charges or pretend a mock is a live payment. A live Razorpay test is blocked until backend credentials are configured.

## Results

| Check | Result |
|---|---|
| `accounts.test_reviewer_demo commerce.tests` | **33 passed** |
| Full Django test suite (`config.test_settings`) | **153 passed** |
| Django system check | **Passed; no issues** |
| Migration drift check (`config.test_settings`) | **No changes detected** |
| Frontend TypeScript/Vite production build | **Passed** |
| Frontend automated tests | No test script exists in `frontend/package.json`. |
| Real Razorpay Test Mode payment | Not run; no Razorpay Test Mode credentials are configured locally. |
| Live Mode payment | Disabled and not attempted. |
| Supabase production migration | Not run; production data was not accessed or changed. |

Tests use the project's isolated SQLite test settings. `makemigrations --check --dry-run` and Django checks passed with `config.test_settings`; no production database or credentials were used.

## Known boundaries

- Razorpay webhooks must be configured in the merchant dashboard to recover from cases where the buyer closes the browser after paying.
- Automatic capture must be enabled; the backend does not fulfill orders for an authorized-but-uncaptured payment.
- The UI reports pending if Razorpay cannot confirm whether a dismissed checkout had a payment attempt. The buyer should check Purchases before retrying.
- An expired normal checkout cannot be resumed; the buyer can start checkout again from the marketplace or cart. Auction winner orders remain pending for retry rather than releasing the auction item on a dismissed modal.
- No browser-based interaction suite is configured, so layout and browser-console checks were not performed in this run.
