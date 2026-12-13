# Authentication Test Report

## Local results

The full isolated Django suite passed: **158 tests**.

Existing account tests exercise registration, JWT login/refresh/logout, private account access, rate limiting, and reviewer-demo access windows. Artisan profile tests cover role gating, profile initialization, and private/public field separation. Added API contract checks confirm unauthenticated access to artisan product listing and price estimation is rejected with HTTP 401. The login OPTIONS contract is also covered.

The local tests use Django's test client and test-only settings. They do not verify a production JWT, Render configuration, the live signing key, or production token expiry/revocation behavior. No user credentials or token values were added to this report.

## Result

**Local authentication regression: PASS. Production authentication: NOT TESTED.**
