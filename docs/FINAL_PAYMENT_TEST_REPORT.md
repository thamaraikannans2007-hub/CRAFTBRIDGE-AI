# Final commerce and payment test report

## Automated checks

The implementation is verified with the local Django `config.test_settings`, which uses isolated SQLite and does not connect to Supabase. Tests mock Razorpay HTTP requests; they cover normal purchase checkout, cart handling, booking and auction workflows, payment verification/failure/retry, idempotency, access scoping, and the Test/Live mode guard. Reviewer login tests cover account provisioning, one-click JWT issuance, rate limiting, profile protection, and review-window expiry.

| Check | Result |
|---|---|
| Full Django suite | **153 passed** |
| Reviewer and commerce focused suites | **33 passed** |
| Django system check | **Passed; no issues** |
| Migration drift check | **No changes detected** |
| Frontend TypeScript/Vite production build | **Passed** |
| Frontend automated test script | None is defined in `frontend/package.json`. |
| Django `check --deploy` in current local environment | **28 findings**: 23 OpenAPI serializer warnings on commerce APIViews and 5 deployment-security warnings because this local environment is not configured as production. |

Do not infer a real provider transaction from mocked tests.

## Commands

From `backend/`:

```powershell
.venv\Scripts\python.exe manage.py check --settings=config.test_settings
.venv\Scripts\python.exe manage.py makemigrations --check --dry-run --settings=config.test_settings
.venv\Scripts\python.exe manage.py test --settings=config.test_settings
```

From `frontend/`:

```powershell
npm ci
npm run build
```

`frontend/package.json` does not define a separate frontend test script. The production build runs TypeScript project checks and Vite bundling.

## External-provider verification

- Razorpay Test Mode: not run in this workspace; no Test Mode credentials were configured.
- Razorpay Live Mode: not enabled and not called.
- Supabase production migrations: not applied.
- Reviewer accounts on production: not provisioned.
- Deployment: not performed.

The local `check --deploy` result is not a clean production gate. The five security warnings are expected for the current development settings; use the production environment values in [DEPLOYMENT.md](DEPLOYMENT.md) and rerun this check. The 23 commerce OpenAPI warnings indicate that the current commerce APIViews still need explicit schema serializers if machine-generated OpenAPI documentation is required; the human-readable endpoint guide is in [BUYER_PURCHASING_GUIDE.md](BUYER_PURCHASING_GUIDE.md), [BOOKING_WORKFLOW.md](BOOKING_WORKFLOW.md), and [AUCTION_PAYMENT_WORKFLOW.md](AUCTION_PAYMENT_WORKFLOW.md).

## Deployment gate

The source changes are ready for review and local build/test validation, but end-to-end hosted payment readiness still depends on the owner configuring Test Mode secrets, webhook and capture settings, applying reviewed migrations to the confirmed database, provisioning reviewer accounts during the approved seven-day window, and completing a real Test Mode checkout. Follow [DEPLOYMENT.md](DEPLOYMENT.md), [RAZORPAY_TEST_MODE_GUIDE.md](RAZORPAY_TEST_MODE_GUIDE.md), and [REVIEWER_DEMO_LOGIN_GUIDE.md](REVIEWER_DEMO_LOGIN_GUIDE.md). Do not enable Live Mode as part of this task.
