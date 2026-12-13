# CraftBridge AI audit report

**Audit date:** 13 December 2026  
**Scope:** Repository files available in the workspace; no production database, Supabase policy, deployment account, or Git history was accessed.  
**Baseline evidence:** The current Django suite passed 86 tests, `manage.py check` passed, the production frontend build passed, and migration-state check reported no changes. A schema-generation pass includes `/api/ai/estimate-price/` but also reports an existing serializer-inference error for the product-image download API.

## Summary

No hard-coded production credential was found in the inspected source, documentation, frontend build configuration, or example environment files. The actual `backend/.env` file exists and is ignored by the root `.gitignore`; its values were not printed or sent to a scanner. Test-only credential strings appear in tests. Git metadata is absent from this folder, so tracked-file status and Git history could not be audited.

The main application architecture is coherent: React uses one Axios client, Django owns JWT authentication and provider calls, product and opportunity ownership checks exist server-side, price estimation is deterministic, and remote image storage defaults to private signed URLs. The principal pre-deployment gaps are public exposure of artisan phone numbers, missing frontend role route guards, insufficient scoped limits on authentication and upload routes, incomplete production security headers/proxy settings, and missing health/CI/deployment configuration.

## Findings

### HIGH

1. **Public artisan profile endpoint includes phone numbers.** `ArtisanProfileViewSet` allows anonymous reads and uses a serializer that includes `phone`. Public profile and marketplace APIs should not expose phone numbers by default. **Planned fix:** use a public serializer without phone; retain phone on the authenticated owner profile endpoint.
2. **Frontend has no role-aware route guard.** `App.tsx` maps artisan and buyer workspace routes directly. Django still enforces API permissions, but an authenticated user can open the other role's UI and receive avoidable 401/403 requests. **Planned fix:** wrap private route groups in role-aware gates while leaving marketplace and public artisan-story routes public.
3. **Login, registration, refresh, and product-image upload lack endpoint-specific throttles.** Current global limits (120 anonymous requests/hour and 1,200 authenticated requests/hour) are too broad for password attempts, account creation, token refresh, and uploads. AI endpoints already have scoped limits. **Planned fix:** add per-IP scoped limits for unauthenticated account routes, and per-user/IP limits for uploads; preserve DRF's 429/`Retry-After` response and log only the scope and actor class.
4. **Production security settings are incomplete.** Production checks currently require a DB, storage, and CORS origin, and turn on secure cookies and HTTPS redirects, but do not configure HSTS, trusted CSRF origins, referrer policy, or an optional trusted reverse-proxy HTTPS header. **Planned fix:** add environment-driven settings and fail-closed production validation. Deployment checks will use placeholder values and will not connect to the database.

### MEDIUM

1. **JWT refresh tokens are kept in `sessionStorage`.** This avoids persistent `localStorage`, but browser JavaScript can still read the refresh token if an XSS flaw is introduced. Moving to HttpOnly cookies would require a coordinated API, CSRF, CORS, and frontend change; that migration is not included in the safe hardening pass. Keep the current token flow and prioritize CSP/XSS controls before changing the auth contract.
2. **DRF throttling uses the default process-local cache.** Limits are effective for this single-process development setup but are not coordinated across multiple backend instances. No Redis service is configured. The deployment checklist will require shared cache-backed limits before horizontally scaling expensive endpoints.
3. **No health endpoint, production WSGI server/static middleware, deployment manifest, or CI workflow exists.** **Planned fix:** add a safe DB-readiness endpoint, Gunicorn/WhiteNoise configuration, setup/deploy documentation, and a GitHub Actions workflow that uses isolated SQLite tests and no production credentials.
4. **OpenAPI schema generation reports an existing response-schema inference error for `ProductEnhancedImageDownloadView` and warnings for method fields.** The new pricing endpoint itself is present in the schema. **Planned fix:** annotate the download endpoint response and the affected computed fields.
5. **No dependency audit or static-analysis tool is configured.** `package.json` has no lint or frontend test script; Python requirements do not include a development audit/static-analysis file. **Planned fix:** add minimal CI checks and dependency scanning without requiring real provider credentials.
6. **The repository has no `.git` directory.** Tracked/untracked status, committed secrets, and history could not be inspected. **Planned fix:** prepare ignore/documentation/CI files, but do not initialize, commit, or push without review.
7. **`backend/.test.sqlite3` is not covered by `.gitignore`.** The ordinary `backend/db.sqlite3`, media, virtualenv, frontend build, `node_modules`, and environment files are ignored. **Planned fix:** ignore all local SQLite databases/journals and runtime uploads/logs.
8. **Supabase security cannot be fully verified from the codebase.** Django uses the service-role key on the server and private buckets by default, but Supabase RLS and Storage policies are project-side settings and were not inspected. No live database or bucket request was made.
9. **No transaction/sale model exists.** `Product.price` is an asking price; there are no realized sale prices or units-sold outcomes. The price estimator therefore remains cost-based and should not be described as trained ML.

### LOW

1. A legacy `ImageEnhancementProviderConfiguration` model/migration retains names for previously considered providers. The active enhancement path uses the configured Hugging Face Spaces; the legacy row is not read at runtime. Removing its table or migration history could lose deployed data, so it is retained pending a production-data review.
2. Several generated and supplied prototype assets are present. The supplied Stitch screenshots/assets are legitimate project sources; build outputs and dependencies are ignored. No model weights were found in the source inventory.
3. The project has no confirmed license. A license file must not be chosen automatically.

### INFORMATIONAL

- Image uploads validate decoded format, dimensions, size, and ownership. Audio uploads have dedicated validation. AI keys remain server-side.
- Product, image, enquiry, application, and marketplace querysets include ownership filters or `select_related`/`prefetch_related` for the common read paths.
- JWT uses Django's signing key, short access lifetime, rotating seven-day refresh tokens, blacklist support, and a logout blacklist endpoint. Registration only accepts the two user roles; the serializer does not allow setting admin flags.
- No password-reset API or SMTP integration exists. It is not represented as implemented.
- External AI calls have explicit timeouts and sanitized error handling, but no automatic retry is used for billable/non-idempotent operations. This avoids duplicate charges. Provider usage metrics/request correlation are not yet implemented.
- No deployment or production data was modified. The last integration browser pass had one expired-access-token 401 which the existing refresh flow recovered from; the retry succeeded.

## Remediation and final verification

### Changes completed

- Public artisan serialization now omits phone numbers while the signed-in artisan profile still returns its own phone. Tests cover both paths.
- Added role-aware frontend guards for artisan and buyer workspace routes. An unauthenticated artisan-route browser check redirected to the role-entry page.
- Added scoped limits for registration, login, refresh, image uploads, voice transcription, translation, listing generation, image enhancement, description generation, and price estimation. Logs record only scope and authentication state. Production requires shared Redis so throttles apply across workers.
- Added fail-closed production host/origin checks and security headers, WhiteNoise static hosting, Gunicorn dependencies, and a readiness endpoint that checks database and cache without exposing infrastructure details.
- Annotated download/serializer schemas; fixed the undefined `ProductImage` reference in AI job failure handling and duplicate URL-module initialization. OpenAPI now validates without errors or warnings.
- Updated React Router to v7.18.7 after npm audit found a high-severity issue in the resolved v6 version. Updated Pillow to 13.0.0 after pip-audit identified advisories in 12.3.0. Image tests pass on Pillow 13; the fast password hasher is set only in test settings.
- Added `.github/workflows/ci.yml`, backend development scan tools, complete backend environment examples, SQLite ignore rules, and [`DEPLOYMENT.md`](DEPLOYMENT.md). GitHub Actions use Node 24-compatible releases. The Gitleaks workflow needs `GITLEAKS_LICENSE` only if the eventual repository is organization-owned.

### Checks run

- Django suite: **93 passed** using isolated SQLite test settings.
- Django system checks: **passed**. Production `check --deploy` and `collectstatic` also passed against synthetic, non-production settings; no Supabase connection was made.
- Migration drift: **none** (`makemigrations --check --dry-run`). No remote migrations were applied.
- OpenAPI schema: **validated**, with no errors or warnings.
- Frontend production build: **passed**. npm audit: **0 vulnerabilities** after the router update.
- pip-audit: **no known vulnerabilities** in the installed backend environment after Pillow and pip updates.
- Ruff's configured actionable checks (`E4,E7,E9,F`): **passed**. Bandit found **no medium/high issues**; six low-severity items are below the CI threshold.
- Browser: unauthenticated protected-route redirect passed, **0 console errors** while Vite was running, and no horizontal overflow at 1366px or 375px.
- The repository-wide default Ruff ruleset reports legacy style/metadata findings, so CI uses the narrower actionable ruleset rather than rewriting migrations and Django class metadata.
- Source secret-pattern matches were inspected without displaying values; the two `sk-` matches were ordinary image-description text, not credentials. The real `backend/.env` was excluded from scans and never displayed.

## Verification limits

The workspace has no Git metadata, so tracked-file state and commit history cannot be verified and the GitHub workflow has not run remotely. Supabase RLS, Storage policies, live database connectivity, Redis reachability, AI quotas, real deployment domains, and production secrets were not queried. The local database and `.env` were left untouched. Browser tokens remain in `sessionStorage`; moving them to HttpOnly cookies needs a coordinated auth/CSRF API change. The separately hosted frontend still needs a Content Security Policy configured at its host. Production requires actual service URLs, secrets, domains, HTTPS/proxy settings, and a completed release checklist. No deploy or remote migration was performed, and source checks cannot guarantee that future deployments or external services will never fail.
