# Reviewer demo login guide

## Login page

The login page includes two quick-access cards:

| Card | Account |
|---|---|
| Buyer demo | `reviewer.buyer@craftbridge.demo` |
| Auction buyer demo | `reviewer.auction@craftbridge.demo` |

The cards call `GET /api/accounts/reviewer-demo/` to check availability and `POST /api/accounts/reviewer-demo/` with `{"demo_role":"buyer"}` or `{"demo_role":"auction_buyer"}` to get a normal Django JWT pair. No password is embedded in React, documentation, or API responses. Both accounts use the customer role; the second is a separate account for testing auction participation.

## Enable a review window

Keep access disabled by default. On the backend host only, set a short timezone-aware review window no longer than seven days:

```dotenv
REVIEWER_DEMO_ENABLED=true
REVIEWER_DEMO_START_AT=2026-12-14T00:00:00Z
REVIEWER_DEMO_EXPIRES_AT=2026-12-21T00:00:00Z
```

Replace these example dates with the approved review schedule. Django rejects invalid timestamps and windows longer than seven days. Do not use the exact sample dates unless they match the actual review period.

After the database migration is applied and the target database is confirmed, run this command from `backend/` with the intended backend environment loaded:

```sh
python manage.py provision_reviewer_accounts
```

The command works only during an active configured review window, creates only the two fixed customer accounts, stores random passwords without printing them, and is idempotent. It refuses to take over any existing non-demo email record. It does not reset existing passwords. Do not point it at an unconfirmed database.

## Isolation and expiry

Reviewer users are marked `is_demo_account`, constrained to active non-staff customers, and cannot edit their account profile. Their JWT is rejected by protected APIs when the configured window is not active. Commerce queries remain scoped by the authenticated user, so each account sees only its own cart, orders, bookings, and bids. Admin, artisan permissions, and other user records are not granted to these accounts.

Status API: `GET /api/accounts/reviewer-demo/`. It reports enabled only when the window is open and both expected DB accounts are present and valid. Login is throttled. Keep `REVIEWER_DEMO_ENABLED=false` outside the approved review window.

## Provisioning is not complete until deployed

This workspace does not provision rows into Supabase or Render. The account migration and command are included; a deployment owner must verify the target database, apply the migration, configure the access dates, and run the command deliberately. No production data was changed by local tests.
