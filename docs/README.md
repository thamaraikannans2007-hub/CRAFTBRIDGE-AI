# CraftBridge AI

React and TypeScript migration of the Google Stitch screen export. The original export remains under `stitch_migrated_copy_of_craftbridge_ai_mobile_prototype/` as a reference.

## Run locally

```sh
cd frontend
npm ci
npm run dev
```

Create a production build from `frontend/` with `npm run build`. The API client reads `VITE_API_BASE_URL` and defaults to `/api` until a backend is connected. For local Vite proxying, copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_API_PROXY_TARGET` if Django is not running at `http://127.0.0.1:8000`.

## Screens

| Route | Screen | Source export |
|---|---|---|
| `/` | Role selection, sign-in, and FAQ | `index.html_20` |
| `/artisan/assistant` | Craftora Sahayak | `index.html_1` |
| `/artisan/home` | Artisan hub | `index.html_2` |
| `/artisan/product-analysis` | Product analysis progress | `index.html_3` |
| `/artisan/products/new` | AI product creation | `index.html_4` |
| `/artisan/dashboard` | Studio dashboard | `index.html_5` |
| `/artisan/catalog` | Smart catalog | `index.html_6` |
| `/artisan/gigs` | Work availability and gigs | `index.html_7` |
| `/artisan/products/marketplace-listing` | Marketplace listing | `index.html_8` |
| `/artisan/sell-everywhere` | Sell everywhere | `index.html_9` |
| `/artisan/products/detail` | Artisan product details | `index.html_10` |
| `/buyer/conversations` | Buyer and artisan conversation | `index.html_11` |
| `/artisan/products/voice` | Voice product entry | `index.html_12` |
| `/artisan/products/review` | Product catalog review | `index.html_13` |
| `/artisan/publish` | Marketplace publishing | `index.html_14` |
| `/marketplace` | Discover handmade products | `index.html_15` |
| `/marketplace/products/:productId` | Published CraftBridge product detail | Live Django marketplace API |
| `/artisan/stock` | Voice stock update | `index.html_16` |
| `/buyer/request` | Custom buyer request | `index.html_17` |
| `/artisan/story` | Artisan story and catalog | `index.html_18` |
| `/marketplace/product` | Leather product detail | `index.html_19` |

## Structure

- `frontend/src/pages/` contains the route-level React screens, including live marketplace listing and detail views.
- `frontend/src/components/` contains shared icons, image fallback, and bottom navigation.
- `frontend/src/layouts/` contains the shared Stitch screen wrapper.
- `frontend/src/context/` contains accessible in-app action feedback.
- `frontend/src/services/` contains the Axios client for backend integration.
- `frontend/src/types/` contains product, artisan, request, and route interfaces.
- `frontend/src/assets/` contains the five supplied JPEG assets.
- `frontend/tailwind.config.cjs` uses the palette, typography, spacing, and radius tokens from the export.

CraftBridge product publication is connected to Django and validates artisan ownership, product readiness, and images before making a listing public. Sell Everywhere loads the artisan's products, publishes to CraftBridge, and prepares manual exports for other destinations. Amazon, Flipkart, ONDC, Indiahandmade, and Makers India are not represented as connected because authorized external publishing integrations are not configured. Payment, message delivery, and artisan matching still depend on their backend integrations. The Voice Product Studio is connected to speech, listing generation, and cost-based price estimation.

## Django API

The backend documentation is in [`BACKEND_README.md`](BACKEND_README.md); the Django source remains in `../backend/`. It provides Django REST Framework APIs for accounts, artisan profiles, products, marketplace discovery, opportunities, enquiries, and AI service integration.

The independent React/Vite app lives in `frontend/`; the Django project remains in `backend/`. All project Markdown files are collected in `docs/`; `.github/` and `.gitignore` stay at the repository root. See [`PROJECT_STRUCTURE_REPORT.md`](PROJECT_STRUCTURE_REPORT.md) for the reorganization record.

The Artisan Product Studio's speech-to-text setup and Groq free-tier billing guard are documented in [`SPEECH_TO_TEXT_SETUP.md`](SPEECH_TO_TEXT_SETUP.md).

The Groq GPT-OSS product-description integration, draft approval flow, and environment configuration are documented in [`BACKEND_README.md`](BACKEND_README.md#voice-to-product-listing).

The artisan price-estimation formula, API contract, and configurable margin settings are documented in [`BACKEND_README.md`](BACKEND_README.md#product-price-estimation).

Marketplace integration status, export behavior, official onboarding references, and remaining limitations are documented in [`MARKETPLACE_INTEGRATION_REPORT.md`](MARKETPLACE_INTEGRATION_REPORT.md).

## Production preparation

The audit findings, deployment requirements, environment settings, and release checklist are in [`AUDIT_REPORT.md`](AUDIT_REPORT.md) and [`DEPLOYMENT.md`](DEPLOYMENT.md). GitHub Actions is configured in `.github/workflows/ci.yml`. Production requires hosted PostgreSQL, private Supabase Storage, Redis, HTTPS, and platform configuration; this workspace has not been deployed.

Contributor setup is in [`CONTRIBUTING.md`](CONTRIBUTING.md), security reporting and secret handling in [`SECURITY.md`](SECURITY.md), and repeatable checks in [`TESTING.md`](TESTING.md).
