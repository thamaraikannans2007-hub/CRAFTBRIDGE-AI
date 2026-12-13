# Security Test Report

## Checks performed

| Area | Result | Detail |
|---|---|---|
| AI demo gate and expiry logic | **PASS, automated** | Tests cover pre-start, active, expiry, shutdown, module gating, usage limits, idempotency and superuser authorization. |
| AI admin authorization | **PASS, automated** | Normal authenticated users are rejected by the demo administration endpoint tests; Django demo admin views are superuser-only. |
| Usage log privacy | **PASS, automated** | Tests assert submitted prompt/content and provider keys are not recorded in usage events. IP/idempotency identifiers are HMAC-hashed. |
| Secret-pattern source scan | **PASS, limited** | No common key-like patterns found in scanned application source/config files. `.env`, dependency trees, build output and VCS metadata were excluded. One JWT-like byte sequence was found in the ignored local `backend/db.sqlite3`; it was not printed or treated as a credential. |
| Frontend secret references | **PASS, limited** | No references to `HF_TOKEN`, `GROQ_API_KEY`, `AI_PROVIDER_API_KEY`, or `SUPABASE_SERVICE_ROLE_KEY` in `src`/`public`. |
| Django production security checks | **WARNING** | `check --deploy` under test settings reports missing HSTS, SSL redirect, secure session/CSRF cookies, and `DEBUG=True`. Production settings were not evaluated. |
| Dependency vulnerability scan | **NOT TESTED** | No npm/pip advisory scan was executed. |
| Live CORS, Supabase RLS, Render secret/source-map review | **NOT TESTED** | No deployed infrastructure or production policies were accessed. |

## Security boundaries

Local settings show secrets available only to Django. This is a presence check; it does not prove those values are correctly scoped, rotated, or configured only on Render. No secret values were emitted in test output or reports. The local database binary and `.env` are gitignored, but repository tracking status could not be verified because the local `.git` worktree metadata points to an unavailable `C:/Users/KANNAN` path.

No penetration test, SQL injection/XSS scanner, dependency scanner, JWT lifecycle matrix, or cross-user IDOR test against a deployed service was performed. No external system was attacked.
