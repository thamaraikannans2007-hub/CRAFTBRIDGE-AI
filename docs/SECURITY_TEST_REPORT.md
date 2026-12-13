# Security Test Report

## Automated coverage executed

The isolated Django suite passed **158 tests**. Existing tests cover authentication and role restrictions, ownership isolation for products/images/enquiries/opportunities, public/private profile fields, image type and size validation, rate limits, payment signature checks, provider error handling, and AI usage gates. The added contract checks verify protected artisan and AI endpoints reject unauthenticated requests.

Bandit completed over the app and QA source at the configured threshold: no medium or high findings; it reported 24 low-severity findings. The repository's selected Ruff check passed. `pip-audit --local` could not reach the advisory service, so dependency vulnerabilities remain **unverified**.

Tests use SQLite and mock external services. They do not prove live Supabase RLS or service-role-key scope, production CORS/CSRF settings, Render secret isolation, Redis availability, or live authorization behavior.

## Not executed

- npm audit or a dedicated penetration scanner in this run.
- Production endpoint/security probes; outbound network was unavailable.
- Supabase policy, bucket access, or production data checks.
- Cross-origin browser requests against the deployed domains.

No secret values are included in the reports or QA logs. No production records, payments, object storage, or provider quotas were touched.
