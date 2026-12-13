# Backend API Test Report

## Executed checks

| Test | Expected | Actual | Result |
|---|---|---|---|
| Full Django suite: `python manage.py test --settings=config.test_settings --verbosity 1` | Existing and new tests pass on isolated DB | 112 tests passed | **PASS** |
| Supabase session pool defaults | No idle Django connections retained by default | 4 database configuration tests passed, including zero-age default and explicit-age override | **PASS** |
| Artisan publish → buyer marketplace visibility | A successful publish appears in public list and detail | Extended publish API regression passed on isolated SQLite | **PASS, isolated DB** |
| Django system check | No application configuration errors | No issues reported | **PASS** |
| Migration check | Models and migrations agree | No changes detected | **PASS** |
| OpenAPI validation | Schema serializes and validates | Validation succeeded | **PASS** |
| Ruff selected correctness checks | No selected E4/E7/E9/F findings | All checks passed | **PASS** |
| Live PostgreSQL connection | Connect to configured Supabase DB | Not attempted; settings engine resolves to PostgreSQL | **NOT TESTED** |

The test settings explicitly use SQLite and keep automated tests away from Supabase. The successful suite validates Django behavior and database configuration in the isolated test setup, not live PostgreSQL extensions, actual pool capacity, hosted migrations, or production records.

## API areas covered by automated tests

The final 112-test Django run includes the repository's application tests, the added demo-access coverage, and the session-pool configuration regression test. It exercises selected account/artisan/product/AI service contracts, validation, ownership restrictions, provider error mapping, price estimation, and access/usage-limit behavior. It is not an exhaustive request-per-route test for every URL, HTTP verb, role combination, or database side effect.

Browser smoke checks confirmed authenticated `GET /api/accounts/me/`, `GET /api/artisans/profile/`, and `GET /api/products/` requests returned 200 in the isolated local environment. Public marketplace category/product and detail calls succeeded. An unauthenticated `/api/products/` request returned 401 as expected for the protected artisan product API; the public marketplace uses separate public endpoints.

## Not tested

- Every registered endpoint's invalid/missing payload, permissions, and database effect.
- JWT refresh, expiry, invalid credentials, buyer/artisan cross-role matrix, or administrator APIs in a deployed environment.
- Hosted PostgreSQL constraints/indexes and live migration status.
- Supabase Storage object upload/read/delete and database rollback behavior.
- Render proxy, production CORS, production HTTPS/cookie configuration, or production rate limits.

No destructive database command was run, and no live records were changed.
