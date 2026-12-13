# Testing and verification

## Frontend

```powershell
Set-Location frontend
npm ci
npm run build
npm audit --audit-level=high
```

## Backend

From `backend/`, install the development requirements and run the single-command QA suite:

```powershell
python -m pip install -r requirements-dev.txt
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite all
```

The runner uses pytest/pytest-django when installed and otherwise falls back to Django's isolated test runner. Available suites are `unit`, `api`, `security`, `ai`, `payments`, and `production-smoke`:

```powershell
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite unit
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite api
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite security
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite ai
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite payments
powershell.exe -ExecutionPolicy Bypass -File scripts\run_qa.ps1 -Suite production-smoke
```

Additional checks:

```powershell
python manage.py check --settings=config.test_settings
python manage.py makemigrations --check --dry-run --settings=config.test_settings
python manage.py spectacular --validate --file $env:TEMP\craftbridge-openapi.yaml --settings=config.test_settings
ruff check accounts artisans ai_services config enquiries marketplace opportunities products --select E4,E7,E9,F --exclude '**/migrations/**'
bandit -r accounts artisans ai_services config enquiries marketplace opportunities products -x '*/migrations/*' -ll
pip-audit --local
```

The route inventory can be regenerated from Django's URL resolver:

```powershell
python scripts\build_api_inventory.py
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

The frontend has no dedicated test or lint script in `package.json`; run `npm.cmd run build` from `frontend/` for the TypeScript and Vite production build.
