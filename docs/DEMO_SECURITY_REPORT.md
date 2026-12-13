# AI Demo Security Report

## Implemented controls

- All AI provider calls remain server-side. Provider keys are read by Django settings and are not returned by demo status/admin responses.
- Demo status and AI availability are enforced by a backend service using timezone-aware timestamps and persisted DB state, rather than a frontend timer.
- Normal users cannot modify demo configuration or usage limits. Demo admin endpoints and Django admin classes require a superuser; changes create audit records.
- Per-user, hashed-IP, module and global rolling-hour limits plus per-module/global concurrency limits are checked before work begins.
- Duplicate request keys are validated and HMAC-hashed; no raw key is stored.
- Usage records avoid submitted content, image/audio payloads, raw IPs and provider credentials.
- Provider health is represented as configuration presence only; status checks do not make an expensive request.
- Automated tests cover expired/not-started/active access, shutdown, role rejection, limits, concurrency, idempotency, and log privacy.

## Local secret configuration check

Without printing values, local backend settings reported Hugging Face token, Groq API key, Supabase URL and Supabase service role key as present. The generic `AI_PROVIDER_API_KEY` was absent. The Groq free-tier confirmation setting is true locally, but account billing state and Render values were not independently checked. Frontend source did not reference the backend secret variable names.

## Risks and limitations

- Render/Vercel environment variables, build artifacts/source maps, Supabase RLS/bucket permissions, and HTTPS/CORS are not remotely verified.
- Deployment checks on test settings warn about HSTS, SSL redirect, secure session/CSRF cookies and debug mode. Production settings must be checked with production configuration.
- The demo timer only persists across process restarts when the deployed database migrations have been applied and the same persistent database is used. That deployment condition was not tested.
- The admin control is a Django admin/API interface, not a separate audited frontend console.
- Maximum audio duration is parsed for WAV only; other accepted formats rely on upload size/provider limits.
- No dependency vulnerability scan, source-map inspection on Vercel, production penetration test, or hosted provider/storage test was run.

No production infrastructure or data was changed. Do not describe the system as production-secure until the remaining deployment checks are complete.
