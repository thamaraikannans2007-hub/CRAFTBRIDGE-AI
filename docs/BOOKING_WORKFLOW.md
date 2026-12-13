# Booking workflow

## Artisan setup

In the product studio, select booking purchase mode and configure a booking price, optional capacity, terms, and active state. The backend stores the offer in `commerce.BookingOffer`, linked one-to-one with the product. Only the owning artisan can configure it. Special-mode products require their matching configuration before publishing.

## Buyer flow

1. A customer selects **Book** on a published product with an active booking offer.
2. `POST /api/commerce/bookings/` sends `product_id` and `quantity` (1–99). The backend reads the configured price, checks capacity and the buyer's existing active booking, then stores a pending booking.
3. Django creates a Razorpay checkout. The browser receives only the public key and order details.
4. The booking becomes confirmed only after payment signature verification and provider confirmation.
5. The buyer can review or retry an eligible checkout in `/buyer/purchases`; the artisan sees booking requests at `/artisan/sales`.

## Status handling

Bookings can be `pending_payment`, `confirmed`, `payment_failed`, `cancelled`, or `expired`. A dismissed/uncertain payment remains pending until Django checks Razorpay or processes a verified webhook. A failed checkout does not become a confirmed booking. Capacity holds and retries follow the service implementation; do not treat a local pending row as proof of payment.

## API examples

```http
POST /api/commerce/bookings/
Authorization: Bearer <Django access token>
Content-Type: application/json

{"product_id": 42, "quantity": 2}
```

Retry a booking with `POST /api/commerce/bookings/{booking_id}/checkout/`. Read the current buyer's bookings through `GET /api/commerce/bookings/` or the buyer dashboard.

## Testing note

Automated booking tests use mocked Razorpay HTTP responses and verify the database transitions. A real Razorpay Test Mode attempt has not been executed in this workspace because no Test Mode credentials are configured. No live payment has been attempted.
