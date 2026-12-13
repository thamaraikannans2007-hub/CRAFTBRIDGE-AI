# Seven-Day AI Demo Access Configuration

## Behavior

The backend has a database-backed singleton `DemoAccessConfiguration`. When both configured timestamps are blank, the first admitted authenticated AI request initializes the UTC start time and persists the expiration (`start + DEMO_ACCESS_DURATION_DAYS`) once. The default duration is seven days and is constrained to 1–30 days. A subsequent process restart/redeploy does not reset the stored row. If explicit timestamps are supplied, they must be timezone-aware ISO-8601 values and expiration must be after start.

The gate runs server-side before provider work. Expired requests return `DEMO_ACCESS_EXPIRED`; disabled access is rejected independently. Products, authentication, marketplace browsing, and previously stored results are outside the AI gate.

## Django environment variables

Set these on the **Render backend service only** (never Vercel/frontend):

```dotenv
DEMO_MODE_ENABLED=true
DEMO_AI_ENABLED=true
DEMO_ACCESS_DURATION_DAYS=7
DEMO_ACCESS_START_AT=
DEMO_ACCESS_EXPIRES_AT=
DEMO_ADMIN_OVERRIDE=false
```

Blank timestamps intentionally select first-use initialization. If the period must align with a judging date, set both timestamps as UTC ISO-8601 values before initialization. Changing the environment later does not silently overwrite an existing database timer.

## Admin controls

- `GET /api/ai/demo/` returns current authenticated-user demo availability.
- `/api/ai/demo/admin/` exposes restricted status and control operations to Django superusers.
- Django admin also exposes demo configuration, per-module limits, usage events, and audit logs to superusers.
- Normal artisans/buyers cannot adjust limits or extend the period. Date/duration changes require `DEMO_ADMIN_OVERRIDE=true`; manual enable/disable and usage limit control remain administrator actions.
- Set `DEMO_AI_ENABLED=false` to stop AI use through environment configuration. A superuser can disable early through the admin controls. No credentials or data are deleted.

There is no custom React admin dashboard. Provider health shown by the admin interface is configuration presence, not a live provider health probe.

## Judge access

Judges use the deployed website's existing registration/login and an authorized non-admin account. The application does not create a shared administrator account or expose provider credentials. No dedicated judge account was provisioned as part of local QA. Render must have the intended API credentials configured before this can work on a deployment.

## Validation and test commands

```powershell
cd backend
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py test ai_services.test_demo_access --settings=config.test_settings
```

To verify expiry in tests, use the isolated test settings/overridden clock fixtures; do not edit or reset a live demo row. The final local suite passed all 111 tests, including 11 focused demo-access tests. Live Render restart/redeploy persistence was not tested; it follows from the database-backed design but must be confirmed after migrations on the target database.

## Deployment limitation

No Render or Vercel service was contacted, configured, or deployed during this task. Configure variables and apply migrations only after confirming the intended target environment. See [DEMO_SECURITY_REPORT.md](DEMO_SECURITY_REPORT.md) and [REMAINING_ISSUES.md](REMAINING_ISSUES.md).
