# Razorpay Test Mode guide

## Current guardrails

- `RAZORPAY_MODE` defaults to `test`.
- Test keys use `RAZORPAY_TEST_KEY_ID`, `RAZORPAY_TEST_KEY_SECRET`, and `RAZORPAY_TEST_WEBHOOK_SECRET`. Existing generic `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` remain a backward-compatible Test Mode fallback.
- Live keys are separately configured. `RAZORPAY_MODE=live` is rejected by the checkout service unless `RAZORPAY_LIVE_ENABLED=true`; the setting defaults to `false`.
- The frontend receives only a public Key ID and a `test`/`live` mode label. The server secret and webhook secret remain in Django.
- Test Mode checkout identifies itself in the payment description and post-checkout message. Test payments simulate the flow and do not charge real money, according to Razorpay's [Test/Live API key documentation](https://axisbank-docs.razorpay.com/smart-collect/api/index-tpv/) and [Web Checkout integration guide](https://hdfcbank-collectnow-docs.razorpay.com/payments/server-integration/php/integration-steps/).

## Configure local or hosted backend

1. Create Test Mode keys in the Razorpay dashboard. Razorpay issues separate Test and Live keys; keep the secret values in `backend/.env` locally or the backend host's secret manager.
2. Set:

   ```dotenv
   RAZORPAY_MODE=test
   RAZORPAY_LIVE_ENABLED=false
   RAZORPAY_TEST_KEY_ID=<test key id>
   RAZORPAY_TEST_KEY_SECRET=<test key secret>
   RAZORPAY_TEST_WEBHOOK_SECRET=<test webhook secret>
   ```

3. Restart the backend process. Do not put any Razorpay secret under a `VITE_` variable or in the frontend environment.
4. For a hosted test, configure the test-mode webhook URL as `https://craftbridge-ai.onrender.com/api/commerce/payments/webhook/` and subscribe to the events configured by the backend integration (`payment.captured` and `payment.failed`). The webhook secret must match the selected mode.
5. Sign in as a customer, purchase a published normal product or try a booking/auction checkout. Use payment instruments listed in the official Razorpay dashboard documentation; the provider's mock page is expected in Test Mode.
6. Confirm order/booking state from the app and provider dashboard. Fulfillment requires a captured payment. Test success, failure, dismissal, retry, and pending confirmation.

Razorpay's integration guide requires server-side verification of the checkout signature and says to check for a captured payment before fulfilling. This project performs these checks in Django and uses mocked provider responses in automated tests.

## Live mode stays off

Do not switch modes for a review/demo. Live mode can charge real customers. Only after a separate owner approval and completed production review should the owner configure `RAZORPAY_LIVE_KEY_ID`, `RAZORPAY_LIVE_KEY_SECRET`, `RAZORPAY_LIVE_WEBHOOK_SECRET`, set `RAZORPAY_MODE=live`, and explicitly set `RAZORPAY_LIVE_ENABLED=true`. The server refuses live checkout while the enable flag is false. A deployment operator must also verify webhook configuration and payment capture behavior.

## Current test result

Automated tests verify server pricing, Test Mode response labels, safe failures, signature checks, provider timeout paths, booking/auction workflows, and that Live Mode remains blocked by default. They mock provider HTTP requests. No real Test Mode checkout was run in this workspace: no Razorpay Test Mode credentials were configured. No Live Mode request was made.
