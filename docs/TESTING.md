# Testing and verification

## Frontend

```powershell
Set-Location frontend
npm ci
npm run build
npm audit --audit-level=high
```

## Backend

From `backend/`, install `requirements-dev.txt`, then run:

```powershell
python manage.py check --settings=config.test_settings
python manage.py makemigrations --check --dry-run --settings=config.test_settings
python manage.py test --settings=config.test_settings
python manage.py spectacular --validate --file $env:TEMP\craftbridge-openapi.yaml --settings=config.test_settings
ruff check accounts artisans ai_services config enquiries marketplace opportunities products --select E4,E7,E9,F --exclude '**/migrations/**'
bandit -r accounts artisans ai_services config enquiries marketplace opportunities products -x '*/migrations/*' -ll
pip-audit --local
```

Production settings checks should use synthetic values and must not target a live database:

```powershell
python manage.py check --deploy
python manage.py collectstatic --noinput
```

The project test settings use a temporary SQLite database, a fast password hasher only for tests, and disable real Groq processing. They do not validate Supabase connectivity or bucket policies. Do not use production credentials for this test suite because Django may create a test database when a PostgreSQL URI is configured.

## Browser smoke checks

With Vite running, verify the public landing page, unauthenticated redirection from artisan and buyer routes, account-role separation using test accounts, image upload UI, and the browser console. Check at 1366px and a 375px viewport for horizontal overflow. For an end-to-end storage or AI test, use an isolated test account and a non-sensitive test image/audio file; confirm that the correct provider and test bucket are configured before making a live request.

The CI workflow runs frontend build/audit, backend tests/checks, OpenAPI generation, static analysis, and secret scanning. It has not run against a remote GitHub repository in this workspace.
