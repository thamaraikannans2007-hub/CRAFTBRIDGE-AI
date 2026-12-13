# CraftBridge AI deployment and release checklist

This guide prepares the source for a Linux deployment. It does not deploy the app or validate a live Supabase project. A deployment target, domain, and production credentials must be configured in the hosting platform's secret manager.

## Required services

- A Linux Python 3.14 runtime for Django 6.1, with PostgreSQL connectivity to Supabase.
- A Supabase PostgreSQL database and a private Storage bucket (the current default bucket name is `craftbridge-products`). Keep the service-role key only in the backend environment.
- A Redis-compatible cache reachable by the backend. Production startup deliberately fails without `REDIS_URL`, so rate limits are shared between Gunicorn workers and replicas.
- Vercel for the Vite frontend and Render for Django, with the frontend API base configured for the deployed Django origin (or equivalent hosts).
- HTTPS at the public edge and a proxy that forwards requests to Gunicorn.

## Backend environment

Set these in the deployment platform, never in the frontend's `VITE_*` environment or in Git:

| Variable | Requirement |
|---|---|
| `DJANGO_DEBUG` | `false` |
| `DJANGO_SECRET_KEY` | A unique random value of at least 50 characters. |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated exact API hostnames. Wildcards are rejected. |
| `SUPABASE_DB_URL` | Supabase PostgreSQL URI; `DATABASE_URL` is accepted as a fallback. Match the URI to the selected direct/session/transaction pool mode. |
| `SUPABASE_DB_POOL_MODE` | `direct`, `session`, or `transaction`, matching the URI. |
| `DB_CONN_MAX_AGE` | Set to `0` for the Supabase session pooler to release client slots after requests; transaction mode forces `0`. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET` | Server-side Storage access; keep the bucket private. |
| `REDIS_URL` | Private `redis://` or TLS `rediss://` URL. Restrict network access and use provider-managed credentials. |
| `CORS_ALLOWED_ORIGINS` | Exact HTTPS frontend origins, comma-separated, with no path. |
| `PUBLIC_WEB_URL` | Canonical HTTPS frontend origin used for public product links. |
| `CSRF_TRUSTED_ORIGINS` | Exact HTTPS origins used for Django admin/session forms, if cross-origin. |
| `PUBLIC_API_BASE_URL` | Public HTTPS API base used when constructing absolute URLs. |
| `GROQ_API_KEY` | Optional server-side voice/listing key. Keep `GROQ_STT_FREE_TIER_CONFIRMED=false` unless the provider account's billing status is re-verified. |
| `HF_TOKEN` | Optional server-side Hugging Face token; never passed to React. |

The rest of the supported settings and local placeholders are listed in [`backend/.env.example`](../backend/.env.example). Create a separate production secret set; do not copy local `.env` values into source control. Frontend public settings are documented in [`frontend/.env.example`](../frontend/.env.example); only `VITE_*` values belong in Vercel, and they must not contain server secrets.

Supabase's session pooler has a finite client limit shared across application instances. The Django default is now `DB_CONN_MAX_AGE=0` for Supabase session-pooler connections. If higher concurrency still exhausts the session pool, use the transaction-pooler URI from Supabase (normally port `6543`) and set `SUPABASE_DB_POOL_MODE=transaction`; do not change the mode without changing to the matching URI. Restart backend processes after changing the pool settings so they release existing sessions.

Set `DJANGO_TRUST_PROXY_SSL_HEADER=true` only if the hosting proxy removes any client-supplied `X-Forwarded-Proto` header and sets its own. Set `RATE_LIMIT_TRUSTED_PROXY_COUNT` only after confirming the exact trusted proxy chain; it defaults to zero and ignores forwarded client IP headers. Production requires HTTPS CORS origins, HTTPS redirects, secure cookies, and HSTS. Increase HSTS only after verifying every subdomain that will receive the policy supports HTTPS.

## Build and deploy

1. Review source and CI results. Protect the default branch and require CI before merge.
2. Configure Vercel with **Root Directory** `frontend`, **Install Command** `npm ci`, **Build Command** `npm run build`, and **Output Directory** `dist`. `frontend/vercel.json` forwards `/api/*` to the Render API before the SPA catch-all rewrites frontend routes to `/index.html`. Set `VITE_API_BASE_URL` to the deployed API URL expected by the frontend; `/api` uses the Vercel proxy.
3. Configure Render with **Root Directory** `backend`. The project dependencies are in `requirements.txt`; install them with `python -m pip install -r requirements.txt`.
4. Run `python manage.py check --deploy` and `python manage.py collectstatic --noinput` from the Render service root (`backend/`) with production environment loaded.
5. Review `python manage.py migrate --plan` using the Supabase direct connection URI. Apply migrations once as a deliberate deploy step using `python manage.py migrate`; do not run them at every worker startup.
6. Set Render's start command to the existing production process command:

   ```sh
   gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120
   ```

7. Configure readiness probe `GET /api/health/`. It returns only `{"status":"ok"}` or generic 503 and checks the database and cache. It does not verify external AI quota or private bucket policy.
8. Verify login, role access, product upload/listing, private image retrieval, and API health post-deployment with a non-production artisan account and test image. Review logs without printing environment values or JWTs.

Use the transaction pooler for short-lived/serverless processes only; migrations should use a direct or session connection. A worker timeout must accommodate configured external AI request timeouts. Do not enable retries for non-idempotent AI operations unless they are idempotent end-to-end.

## Release gate

- [ ] CI passed: frontend build/audit, Django tests/checks, migration drift, OpenAPI validation, Bandit, pip-audit, and secret scan.
- [ ] `manage.py check --deploy` passed against production-like settings.
- [ ] Supabase schema migrations reviewed and applied once; no database reset or data deletion.
- [ ] Private Storage bucket and object policies/RLS verified in Supabase dashboard.
- [ ] Backend/frontend origins, HTTPS/proxy behavior, and CORS/CSRF allowlists verified.
- [ ] Configure a Content Security Policy at the frontend host after checking the app's actual font/image/API origins; this repository does not control the static host's response headers.
- [ ] Redis health, database backups, monitoring, and rollback procedure verified.
- [ ] No license was added because project ownership/licensing was not specified; choose one before public release if needed.
- [ ] Run a post-deploy smoke test and review host/platform logs.

If the repository is owned by a GitHub organization, the Gitleaks action requires a license secret named `GITLEAKS_LICENSE`; personal-account repositories do not require it. Configure that secret in GitHub before relying on the secret-scan job.

This checklist cannot guarantee a third-party provider, hosting platform, or external dependency will never fail. The deployment owner must verify live service accounts, policies, backups, and post-deploy behavior.
