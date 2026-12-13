# Bug Fix Report

## Confirmed issue fixed

**Publishing failed on Supabase PostgreSQL.** The attached log shows `POST /api/products/4/publish/` raising `NotSupportedError: FOR UPDATE cannot be applied to the nullable side of an outer join`. `category` is nullable and `select_related("category")` adds an outer join; the default `select_for_update()` tried to lock both tables.

**Fix:** The publish transaction now uses `select_for_update(of=("self",))`, which locks only the `Product` row. Category validation remains in place. The integration still updates the saved product's published flag/timestamp and CraftBridge channel record.

**Visibility verification:** Extended the owner/publish regression test to assert the published state in the artisan product detail, public `/api/marketplace/products/` list, and public product detail. The targeted test and full **112-test** Django suite passed with isolated SQLite settings. This verifies API flow and public filtering locally; it does not constitute a live Supabase publish.

**Supabase session-pool client exhaustion.** The attached traceback reports `EMAXCONNSESSION` at the 15-client session-pool limit. Sanitized settings confirmed session-pool mode on port 5432 with Django `CONN_MAX_AGE=60`, allowing idle workers to hold slots.

**Fix:** Supabase session-pool connections now default to `CONN_MAX_AGE=0`; transaction mode already forces zero. Updated `backend/.env.example`, the local ignored `backend/.env` (only `DB_CONN_MAX_AGE=0` was changed), and pool guidance in the backend README (now `docs/BACKEND_README.md`). An explicit age remains available for deployments that have budgeted their client slots. Added a regression test.

**Verification:** All four database configuration tests passed, followed by the full Django suite (**112 passed**) on isolated SQLite settings. No live database connection was attempted. Restart the local/backend processes to release their existing sessions. If concurrent traffic still reaches the 15-client cap, configure app traffic with Supabase's transaction-pool URI (normally port 6543) and set `SUPABASE_DB_POOL_MODE=transaction` to match.

**Artisan home displayed static sample business information.** The page showed hardcoded identity/activity/product-style content instead of the signed-in artisan's current profile and product records.

**Fix:** `frontend/src/pages/artisan/ArtisanHubPage.tsx` now loads the current account, artisan profile, and products from the existing APIs. Greeting, product totals, published/draft counts, recent product details, image/price/stock content, and navigation links are driven by the retrieved records. Sales, orders, and reviews display an explicit unavailable state until corresponding records are available, rather than fake metrics.

**Verification:** Local browser session with a temporary artisan/product showed the expected account and `1 product · 1 published`; the final reload had no console errors and API calls returned 200. `npm run build` passed after the change.

## Other QA observations

- An unauthenticated request to private `/api/products/` returns 401 as designed; authenticated artisan access succeeds. Public browsing uses marketplace APIs.
- A 404 for an intentionally nonexistent marketplace product is handled in the UI.
- Earlier browser proxy errors occurred while the local backend was stopped; they were not present after starting the isolated QA backend.
- The local backend configuration does not contain the optional generic `AI_PROVIDER_API_KEY`; compatibility text translation/listing routes using that adapter remain unavailable until configured.

No production data or destructive actions were used. No other bug was changed based only on a visual guess.
