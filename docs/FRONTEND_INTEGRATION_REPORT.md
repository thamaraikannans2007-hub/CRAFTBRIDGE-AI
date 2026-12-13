# Frontend Integration Report

## Static integration check

- `frontend/src/services/apiClient.ts` uses `VITE_API_BASE_URL` and defaults to `/api`; access tokens are attached in the shared Axios request interceptor.
- `frontend/.env.example` points local API requests to `/api` and Vite proxy target to `http://127.0.0.1:8000`.
- Reviewed frontend account, marketplace, commerce, product-image, publishing, price-estimation, and voice-listing service paths against the registered Django routes in [API_ENDPOINT_INVENTORY.md](API_ENDPOINT_INVENTORY.md). No provider API key is referenced from frontend source in the inspected services.
- `npm.cmd run build` from `frontend/`: **PASS** — TypeScript and Vite production build completed.
- `package.json` defines no frontend test or lint script.

## Browser checks

A local landing page was opened in Playwright. The first attempt used an empty, unmigrated local test SQLite file and showed HTTP 500 responses for the reviewer-demo status request. The isolated test database was then migrated, and a direct DRF test-client GET to the same endpoint returned HTTP 200 with demo access disabled. A complete browser recheck could not be confirmed because local dev servers could not be kept bound in the restricted environment.

Therefore the production build is verified, but a full browser workflow, responsive viewport pass, and clean-console check are **NOT VERIFIED in this run**. No production account was used.
