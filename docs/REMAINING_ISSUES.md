# Remaining Issues and Unverified Work

## Deployment blockers / verification required

1. **Render and Vercel were not inspected or changed.** Confirm the Django-only provider variables, database URL, Supabase storage credentials, allowed hosts, CORS, HTTPS cookies, and static/source-map policy in the actual deployment dashboards. No deployment or Git push was made.
2. **Update the deployed pool configuration.** An explicit Render `DB_CONN_MAX_AGE` overrides the code default. Set it to `0` and restart/redeploy the backend to release old sessions. If concurrency still exceeds the pool's 15 clients, use the Supabase transaction-pool URI (normally port 6543) with `SUPABASE_DB_POOL_MODE=transaction`; do not change only the mode while keeping the session URI.
3. **Live Supabase PostgreSQL and Storage were not contacted.** Apply/verify migrations and run a non-destructive connectivity, upload, retrieval, and cleanup test against the intended deployment only after confirming its target.
4. **No real AI inference was executed during this QA pass.** Hugging Face/Groq configuration presence does not establish provider availability, account credits, rate limits, model uptime, or successful output persistence.
5. **The optional generic text provider is unset locally.** `AI_PROVIDER_API_KEY` is absent. Compatibility endpoints for typed translation, voice listing generation, and the older product-id description workflow rely on that provider. Configure it on Django/Render or explicitly approve reuse of the Groq implementation for those routes.
6. **Audio duration enforcement is complete only for WAV parsing.** The server rejects audio over the file-size limit and enforces a 90-second duration when it can read WAV metadata. Duration metadata for WebM/MP3/M4A/etc. is not parsed server-side; do not treat the 90-second rule as fully enforced for those formats.
7. **Admin interface is API/Django admin, not a purpose-built React dashboard.** Superuser-only status/config endpoints and Django admin controls exist; no new frontend admin page is registered.
8. **Production security checks are still required.** The isolated test settings intentionally trigger five deploy warnings; run checks with real production settings after secure values are confirmed.
9. **Automated browser test infrastructure is absent.** `package.json` has no Playwright test runner, test fixtures/page objects, lint script, or automated frontend route suite. Browser coverage was a manual Playwright smoke run, not exhaustive automation.
10. **The route list has no dedicated buyer dashboard, cart, wishlist, order-history, review, notification-settings, or custom admin page.** This is an observation of registered routes, not authorization to invent those pages.
11. **Repository status could not be verified.** Git commands fail because local worktree metadata references unavailable `C:/Users/KANNAN`. Secret scan findings therefore cannot be labeled “tracked” or “untracked.”

## Not certified

The application is not certified production-ready, fully tested, or ready to deploy based on this local run. Buyer/admin role matrices, every form/button, full responsive matrix, marketplace publication, external marketplace integrations, production data effects, dependency advisories, concurrency and performance targets remain unverified.
