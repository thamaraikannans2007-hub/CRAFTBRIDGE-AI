# Payment security report

## Controls in the current implementation

- Django creates provider orders from database prices; client-supplied prices are not trusted.
- Razorpay Key Secret and webhook secret are read only by Django settings. The browser receives the public Key ID only.
- Checkout signatures are verified server-side, then the payment is fetched and checked for provider order, amount, currency, and captured status. Fulfillment is not based on a frontend success callback alone.
- Webhook signatures are checked against the raw body. Repeated captured events are processed idempotently.
- Test and Live keys are separate. Live mode defaults off and is rejected unless explicitly enabled. The frontend receives the current mode for display.
- Orders, cart items, bookings, and bids are scoped to their owner. Artisans can update fulfillment only for their own order lines.
- Reviewer accounts are normal customer users with a database constraint against staff/superuser privilege, random unreported passwords, throttled one-click login, and time-window enforcement in JWT authentication. Reviewer profile edits are denied.

## Limitations and owner actions

- Local automated tests mock Razorpay responses. No real Test Mode payment was made because credentials are not present in this workspace.
- The migration adding `is_demo_account`, product purchase mode, and commerce tables must be reviewed and applied deliberately on the confirmed target database.
- Render secrets, the real webhook endpoint/event setup, payment capture mode, Supabase policies, and Vercel/Render deployment were not remotely inspected.
- Before live activation, the owner still needs a verified Test Mode run, refund/support workflow, webhook verification, a deliberate migration, and explicit approval. This report does not certify production launch readiness.

## Secret handling

No actual credentials are included in this report or added to frontend code. Keep provider secrets in Render's backend secret configuration or ignored `backend/.env`. Never commit `.env` or `VITE_*` Razorpay secret values.
