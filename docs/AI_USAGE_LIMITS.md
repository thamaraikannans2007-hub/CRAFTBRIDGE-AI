# AI Usage Limits

## Defaults

Defaults are initialized into `AIUsageLimit` and can be edited by superusers. Counts are rolling-hour request admission limits. Each module also has a concurrency cap.

| Module | Requests/user/hour | Requests/IP/hour | Concurrent/module |
|---|---:|---:|---:|
| Image enhancement | 5 | 12 | 2 |
| Speech-to-text | 10 | 20 | 3 |
| Translation | 10 | 20 | 3 |
| Description generation | 10 | 20 | 3 |
| Voice listing generation | 10 | 20 | 3 |
| Price estimation | 30 | 60 | 10 |

Global defaults: 300 admitted requests/hour and 3 concurrent AI jobs. Processing leases older than 15 minutes are marked failed during subsequent admission. These are application limits, not provider billing limits.

Image uploads use the configured `MAX_UPLOAD_SIZE` (default 10 MiB) and enhancement validates image type, dimensions and output pixel limits. Audio uses the same upload-size configuration and caps to 25 MiB; WAV duration metadata is limited to 90 seconds. See the non-WAV duration limitation in [REMAINING_ISSUES.md](REMAINING_ISSUES.md).

## Environment variables

Render backend variables are available in `backend/.env.example`: `AI_USAGE_GLOBAL_REQUESTS_PER_HOUR`, `AI_USAGE_GLOBAL_MAX_CONCURRENT`, and per-module `AI_*_PER_USER_PER_HOUR`, `AI_*_PER_IP_PER_HOUR`, and `AI_*_MAX_CONCURRENT`. Numeric values are validated at startup. DB-stored limits can be administered after migrations.

## Duplicate requests and logs

React AI service calls generate an `Idempotency-Key`; the backend validates it and stores only an HMAC hash. Usage events record user, provider/model identifiers, module, status, timestamps, duration, and error code. They do not store prompts, audio, image bytes, API keys, or raw IP addresses. Provider-reported usage is not fabricated; estimated usage remains unset when no provider billing value is available.

When a limit is exceeded, the server returns a clear HTTP 429 response. AI endpoints share the demo access policy and remain blocked after expiry.

## Operations

Use Django admin or the superuser-only `/api/ai/demo/admin/` controls to inspect/update limits. Do not loosen global/per-user caps without considering the provider's own quotas. No concurrency load test or real billing-meter test was performed.
