# Production Smoke Test Report

## Target and safety

Targets were the configured CraftBridge Vercel frontend and Render backend. `backend/scripts/production_smoke.py` was run with its defaults. It sends only `GET` requests for the frontend root, health, marketplace categories and marketplace listing, plus `OPTIONS` preflights for account login and transcription. The preflight checks require the exact frontend origin, POST allowance, and `idempotency-key` allowance.

## Result

**BLOCKED — network access from this environment was denied.** Every request failed before receiving an HTTP response. This is not evidence that the production URLs or routes are failing; no status code or response body was received.

No login, authenticated request, database write, payment, upload, or AI-provider request was sent. Re-run from a network-enabled environment with:

```powershell
Set-Location backend
python scripts/production_smoke.py
```
