# CraftBridge AI — Complete Local QA Report

**Run date:** 2026-12-13 (Asia/Kolkata)  
**Scope:** Local code, isolated browser session, temporary SQLite QA database. No live database, storage bucket, deployed service, or production user data was modified.

## Summary

| Check | Result | Evidence / limit |
|---|---|---|
| Django backend suite | **PASS** | 112 tests passed using `config.test_settings` (SQLite), including the session-pool regression test and 11 demo-access tests. |
| Django system check | **PASS** | `manage.py check --settings=config.test_settings` |
| Migration consistency | **PASS** | `makemigrations --check --dry-run`; no model changes pending. Migrations were exercised against the isolated test database only. |
| OpenAPI schema validation | **PASS** | `manage.py spectacular --validate` completed successfully. |
| Ruff static checks | **PASS** | `ruff check ai_services config/settings.py --select E4,E7,E9,F` |
| Frontend production build | **PASS** | `npm run build` ran TypeScript project build and Vite production build. |
| Browser smoke checks | **PASS, limited** | Routes and interactions listed in [FRONTEND_TEST_REPORT.md](FRONTEND_TEST_REPORT.md); current artisan-home reload had zero console errors. |
| Supabase session-pool regression | **PASS, config-only** | Sanitized settings confirmed session mode and 60-second persistent connections; regression now asserts a zero-age default. No live Supabase connection attempted. |
| Publish → buyer catalog regression | **PASS, isolated DB** | The publish API test now verifies owner detail, public marketplace list, and buyer product detail after publication. PostgreSQL lock behavior was fixed from the supplied trace but not exercised against live Supabase. |
| Django deployment checks | **WARNING** | Test settings report five expected deployment warnings: HSTS, SSL redirect, secure session cookie, secure CSRF cookie, and `DEBUG=True`. These are not production settings verification. |
| Live PostgreSQL/Supabase | **NOT TESTED** | Settings resolve to the PostgreSQL backend, but no live connection or data operation was attempted. |
| Live AI provider inference / storage | **NOT TESTED** | Automated provider calls were mocked. No quota-bearing request or Supabase upload was sent during this QA run. |
| Render/Vercel deployment configuration | **NOT TESTED** | No deployment console was accessed and no infrastructure was changed. |

## Browser smoke coverage

Verified with a temporary local artisan account and seeded temporary product:

- Welcome page and navigation into artisan sign-in/registration.
- Local artisan login, account profile data, artisan workspace, profile menu, and sign-out back to the welcome page.
- Public marketplace product and category requests, product search/filter interaction, product detail, and handled invalid-product state.
- Artisan home showing the signed-in artisan and database-backed product totals; no invented sales/order/review analytics.
- Product photo file selection, replacement (“Upload different”), and retake flow using a temporary PNG. The image remains a preview until the user saves the product.
- A 375 × 812 viewport smoke check; no obvious horizontal page overflow was observed. This was not a full responsive matrix.

The first browser pass occurred before the isolated backend server was started and produced proxy errors. The final reload against the running isolated backend returned 200 for account, artisan profile, and product APIs and had zero current console errors. A deliberately invalid detail URL returned 404 and rendered the handled error state.

## Local configuration observations

Secret values were never printed. Django settings report the PostgreSQL engine, presence of the local backend Hugging Face and Groq credentials, and the Groq free-tier confirmation flag. The optional `AI_PROVIDER_API_KEY` is absent. The `.env.example` demo timer is configured for seven days, with timestamps blank so the persistent database initializes them on the first admitted AI request.

These observations do not prove that Render has matching variables, Supabase is reachable, provider accounts are funded/available, or a deployed instance has applied migrations.

## Readiness

This is **not a production-readiness certification**. Review [REMAINING_ISSUES.md](REMAINING_ISSUES.md) before deployment. Do not interpret the successful isolated SQLite test run as proof of PostgreSQL, Supabase Storage, real AI inference, external marketplace publishing, or production security behavior.
