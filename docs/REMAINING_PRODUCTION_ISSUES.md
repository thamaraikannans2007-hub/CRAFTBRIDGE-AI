# Remaining Production Issues

## Groq transcription 503 cause still needs production evidence

The local configuration is present and internally consistent, but Render's environment cannot be inspected from this workspace. The production 503 body was not provided, and a live authenticated transcription request was not made. Therefore the exact production cause is unresolved; changing the provider or silently retrying another provider would be unsafe.

For the next failing request, inspect the response body in the browser Network panel and share only `error_code` (or `code`) and the user-facing `detail`/`message`. Do not share request headers, JWTs, audio, or environment values. Check these Render variables without pasting their values:

- `GROQ_API_KEY`: configured in the backend service.
- `GROQ_STT_FREE_TIER_CONFIRMED`: `true` only while the account remains confirmed Free with billing disabled.
- `GROQ_STT_MODEL`: `whisper-large-v3`.
- `GROQ_API_BASE_URL`: valid HTTPS Groq API base; the speech adapter uses the official `/audio/transcriptions` and `/audio/translations` endpoints.

The backend now logs only the AI module and error code for admission/transcription failures. Those logs are available after the code change is deployed. Likely codes have different meanings: `free_tier_confirmation_required` or `integration_not_configured` indicate server configuration; `unsupported_model_configuration` indicates a model mismatch; `provider_authentication_failed` indicates Groq rejected the server key; `provider_timeout`/`provider_unavailable` indicate transport/provider trouble; and `provider_rate_limited` or `free_tier_unavailable` indicate provider limits. Use the actual response code rather than inferring from HTTP 503 alone.

## Additional reported 404

No additional 404 was reproduced at the deployed frontend during this check. The production root, direct nested voice URL, and observed assets loaded successfully. To identify any different 404, provide its full request URL and status from the browser Network panel; do not include credentials.

## Supabase Storage

The live readiness endpoint confirms PostgreSQL and cache health, not object storage. A read-only Supabase bucket metadata request from this workspace could not establish a network connection, so storage remains unverified here. No storage writes or deletes were attempted. Confirm storage from the Render environment or use the application's existing upload flow after deployment.

## Deployment verification

The fixes have not been deployed. After approval and deployment, verify:

1. An authenticated artisan with no profile can GET `/api/artisans/profile/` and receives an initialized profile.
2. A buyer receives 403 from that endpoint; incomplete artisan profiles remain absent from public discovery.
3. Voice transcription returns either a successful response or its precise safe error code, with browser speech fallback available when Groq is unavailable.
4. The browser console/network panel has no unexplained 404. If one remains, record its exact URL and status.
