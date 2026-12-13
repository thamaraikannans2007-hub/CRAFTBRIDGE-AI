# CraftBridge AI Production Error Audit

**Audit date:** 2026-12-13  
**Scope:** Artisan profile 404, voice transcription 503, frontend 404, and related security/configuration checks.

## Findings

| Reported issue | Finding | Evidence and limits |
|---|---|---|
| `GET /api/artisans/profile/` returns 404 | The URL exists. The 404 came from `MyArtisanProfileView.get_profile()` raising `NotFound` when the authenticated artisan had no `ArtisanProfile` row. | `backend/config/urls.py` includes `artisans.urls`; `backend/artisans/urls.py` maps `profile/`; the missing-row branch was present in `backend/artisans/views.py`. Live unauthenticated access returns 401, confirming that the route resolves and is protected. Production data for a particular artisan was not inspected. |
| `POST /api/ai/transcribe/` returns 503 | The frontend sends audio as multipart `audio` plus `Idempotency-Key`. Django requires JWT and an artisan role, validates the upload, then uses Groq's `whisper-large-v3` transcription endpoint. The production 503's exact branch cannot be determined without its response `error_code` or Render logs. | Local `backend/.env` was checked without printing values: the Groq key is present, the free-tier guard is enabled, and the configured model is `whisper-large-v3`. This does not establish Render's environment or the provider's live availability. Production Groq was not called. The code can return configuration/guard errors, provider authentication failure, timeout, or provider unavailability; these are distinct causes. |
| Additional frontend resource 404 | No 404 was reproduced in the live browser checks. The Vercel root and `/artisan/products/voice` returned 200; the nested route then redirected to `/` because the browser had no authenticated session. The logo, JS, CSS, and fonts returned 200/304. | `frontend/vercel.json` routes `/api/:path*` to Render before its SPA fallback to `/index.html`. The report did not include the URL of the additional 404, so a different resource cannot be identified from the supplied information. |

## Security and service configuration

- Django CORS uses explicit configured origins, allows `idempotency-key` through `corsheaders.defaults.default_headers`, and places `CorsMiddleware` before `CommonMiddleware`. No wildcard origin is configured in the application code.
- The live Vercel origin successfully completed a transcription POST preflight including `Authorization` and `Idempotency-Key`. The deliberately invalid JWT was rejected with 401 before audio validation or provider work.
- JWT authentication remains the DRF default. Artisan-only endpoints also enforce the artisan role.
- CSRF trusted origins and HTTPS production checks remain environment-driven. No authentication or CSRF settings were changed.
- Live `GET /api/health/` returned HTTP 200 with `{"status":"ok"}`. The health endpoint checks PostgreSQL and the configured cache (Redis in production).
- Supabase Storage could not be independently confirmed from this workspace: a read-only bucket metadata request failed to establish a network connection. No bucket, object, or credential was changed. Automated storage tests use mocked HTTP responses.
- The Hugging Face, Supabase, and Groq credentials were not printed. No production environment values were changed.

## Verification boundary

This audit confirms source-level causes and safe live behavior. It cannot establish which production Groq 503 branch ran because no authenticated failing response body or Render log was available. See [REMAINING_PRODUCTION_ISSUES.md](REMAINING_PRODUCTION_ISSUES.md).
