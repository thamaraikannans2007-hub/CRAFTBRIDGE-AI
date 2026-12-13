# CraftBridge AI Production Fix Report

**Date:** 2026-12-13

## Changes made

- `backend/artisans/views.py`
  - The authenticated artisan profile GET now initializes a private profile when the artisan does not yet have one. Its display name uses the registered name, falling back to the email prefix; craft and location remain blank until provided.
  - Public artisan discovery excludes incomplete placeholder profiles.
  - POST can complete a placeholder created by GET while retaining 409 for an already populated profile. No database schema or migration changed.
- `backend/artisans/tests.py`
  - Added coverage for profile initialization, completing the placeholder, buyer authorization, and hiding incomplete profiles from the public directory.
- `backend/ai_services/views.py`
  - Added privacy-safe warning logs containing only the module/error code for AI admission rejection and transcription failures. No request content, credentials, or provider response bodies are logged.
- `frontend/src/context/AuthContext.tsx`
  - API errors now prefer backend `message` and `error` fields, so a demo-access response displays its explanation instead of the internal code.
- `frontend/src/pages/artisan/VoiceProductPage.tsx`
  - Reads both `error_code` and `code`, and exposes the existing browser-speech fallback when the server reports provider/configuration unavailability, including HTTP 503.
- `frontend/src/components/AccountMenu.tsx`
  - Shows a clear incomplete-profile prompt when the backend initializes an artisan profile with blank craft/location fields.

## Tests and checks

| Check | Result |
|---|---|
| `python manage.py check` | Pass; no issues reported. |
| Focused artisan, mocked Groq/audio validation, and CORS preflight tests | Pass; 28 tests. |
| Full backend suite with `config.test_settings` | Pass; 120 tests. Uses isolated SQLite and mocked provider/storage requests; it does not modify production data or contact Groq. |
| `makemigrations --check --dry-run` | Pass; no model changes detected. |
| Ruff on changed backend files | Pass. |
| `npm run build` in `frontend/` | Pass; TypeScript and Vite production build completed. |
| Frontend test script | Not available in `package.json`; only `dev`, `build`, and `preview` scripts are defined. |
| Live Vercel SPA/static checks | Root and nested voice URL returned 200; static resources returned 200/304; no 404 reproduced. |
| Live Vercel-to-Render CORS preflight | Pass; `Idempotency-Key` and Authorization preflight reached the protected API, which correctly rejected the invalid JWT with 401. |
| Live backend readiness | Pass; `/api/health/` returned HTTP 200 `{"status":"ok"}`. |
| Live Supabase Storage check | Unverified; workspace network connection to the read-only bucket metadata API failed. |
| Real Groq request | Not performed; production Render credentials and an authenticated failing request were not available, and the observed failure's error code was unavailable. |

## Deployment status

No commit, push, production environment edit, or deployment was performed. The profile behavior and frontend error handling take effect only after the corresponding backend and frontend changes are deployed. After deployment, verify the profile endpoint with an artisan account that has no profile and retry transcription once while checking only the returned `error_code`/`code` and safe Render log code.
