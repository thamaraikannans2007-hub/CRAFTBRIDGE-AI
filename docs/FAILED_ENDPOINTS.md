# Failed and Unverified Endpoints

## Confirmed local failures

No endpoint test failed in the local Django suite. The full **158-test** run passed.

The first local browser attempt did receive HTTP 500 from `GET /api/accounts/reviewer-demo/` because the runserver was pointed at the empty test-only SQLite file before migrations. After migrating that isolated test DB, the same request through DRF's test client returned HTTP 200. This was a local test-environment setup issue; a full browser recheck remains unverified.

## Production

The production smoke run is **BLOCKED**, not failed: this environment could not reach Vercel or Render, so it received no HTTP response and cannot confirm a production 404, 5xx, CORS failure, or latency issue. Re-run [PRODUCTION_SMOKE_TEST_REPORT.md](PRODUCTION_SMOKE_TEST_REPORT.md) from a network-enabled environment.

## Requested capabilities with no registered API route

The generated route inventory contains no wishlist endpoint and no custom app API for administrator user management, artisan verification, or complaint review. The repository has Django admin separately; it is not represented as a custom REST endpoint. These are recorded as **not implemented/not found**, not as observed 404s. No endpoints were invented or added for them.

## Schema gaps

`drf-spectacular --validate` exited successfully, but logged 99 schema warnings/errors over 23 APIViews whose request/response serializers are not declared. These are documentation coverage gaps; the API suite did not fail. See [API_TEST_REPORT.md](API_TEST_REPORT.md).

## Other QA findings

- The CI-scope Ruff check passed. An expanded scan that included the commerce app found 10 unused-import findings (`F401`) in its serializers, services, and views; these were left unchanged because they do not break endpoint behavior and the requested work was test infrastructure.
- Dependency advisory audit could not connect to PyPI, so dependency vulnerability status is unknown.
