# Auction and winner-payment workflow

## Artisan setup

The owning artisan configures the auction on an unpublished auction-mode product using `PUT /api/commerce/products/{product_id}/auction/` with a starting price, minimum increment, and start/end timestamps. The database constraint requires the end to follow the start. Existing bids prevent unsafe reconfiguration.

## Buyer flow

1. The public product page shows auction timing and masked bid history.
2. An authenticated customer bids through `POST /api/commerce/auctions/{product_id}/bid/`. Django rejects the owner's own bids, bids before/after the window, and amounts below the next minimum.
3. At close, the highest bidder is eligible for winner checkout through `POST /api/commerce/auctions/{product_id}/pay/`.
4. Django creates a price-snapshotted order and Razorpay order. Only signature verification plus captured provider status confirms payment and changes fulfillment state.
5. The buyer sees active bids and won auctions at `/buyer/purchases`; artisans review their auction activity at `/artisan/sales`.

The winner is determined from server-stored bids, not a value sent by the browser. Auction and payment states may remain pending when provider confirmation is delayed. The system does not mark an unpaid winner order as paid.

## Example requests

```http
POST /api/commerce/auctions/42/bid/
Authorization: Bearer <Django access token>
Content-Type: application/json

{"amount": "1200.00"}
```

```http
POST /api/commerce/auctions/42/pay/
Authorization: Bearer <Django access token>
Idempotency-Key: <unique value>
```

`GET /api/commerce/auctions/{product_id}/bids/` is public for a published auction and returns bid summaries without buyer email or account identifiers.

## Verification scope

Automated tests cover auction schedule validation, minimum bid enforcement, owner restrictions, close/winner logic, checkout retries, payment failure, and idempotent capture using mocked provider responses. No live-mode request or payment was performed.
