# CraftBridge AI Django API

This backend is isolated in `backend/`; it does not replace or modify the React/Vite frontend. It provides real database-backed APIs for accounts, artisan profiles, products, marketplace discovery, opportunities, enquiries, and AI jobs.

## Run locally

Python 3.14 is supported by the selected Django 6.1 line. The requirements also use Django REST Framework 3.18, SimpleJWT, Pillow, Psycopg 3, and drf-spectacular.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

On macOS/Linux, activate the environment with `source .venv/bin/activate`. With `SUPABASE_DB_URL` and `DATABASE_URL` unset, local development uses SQLite so the API and tests work without a database server. For Supabase, copy the PostgreSQL URI from **Supabase Dashboard → Connect** into `SUPABASE_DB_URL`. `DATABASE_URL` remains supported as a conventional alias for local PostgreSQL or deployment platforms. Production mode (`DJANGO_DEBUG=false`) requires PostgreSQL, explicit allowed hosts and CORS origins, a private Django secret, and configured Supabase Storage.

The local Vite frontend runs at `http://localhost:5173`; that origin is included in the development CORS list. Local uploads are stored under `backend/media/` and served by Django only while `DJANGO_DEBUG=true`. The default response URL points to `http://localhost:8000/media/...`.

## API documentation

- Interactive OpenAPI UI: `http://localhost:8000/api/docs/`
- OpenAPI JSON: `http://localhost:8000/api/schema/`
- Django admin: `http://localhost:8000/admin/`

## Applications and important files

| App/file | Purpose |
|---|---|
| `config/settings.py` | Environment configuration, PostgreSQL/SQLite setup, CORS, JWT, upload limits, and provider settings. |
| `config/test_settings.py` | Isolated SQLite test configuration that prevents tests from connecting to Supabase or invoking real Groq speech calls. |
| `config/urls.py` | API routing, OpenAPI documentation routes, and debug-only local media serving. |
| `accounts/` | Custom email-based user model, role choices, registration, JWT login/refresh/logout, `/me`, and role permissions. |
| `artisans/` | Public artisan profiles and authenticated artisan-owned profile create/update. |
| `products/` | Categories, owner-scoped product CRUD, publish state, image validation, metadata, and Supabase/local storage. |
| `marketplace/` | Public published product listing/search/category filtering, product details, artisan details, and active categories. |
| `integrations/` | Seller-scoped marketplace status, native CraftBridge publication audit, channel listing/sync records, and manual exports. No external seller credentials or API calls are configured. |
| `opportunities/` | Customer-posted work opportunities, artisan applications, ownership checks, and application status. |
| `enquiries/` | Customer-to-artisan messages, role-scoped inboxes, and artisan replies/status updates. |
| `ai_services/providers.py` | External AI provider interface and HTTP adapter; no provider response is synthesized. |
| `ai_services/groq_speech.py` | Groq Whisper Large V3 transcription/audio-translation adapter; the key remains server-side and a Free-tier confirmation gate blocks calls by default. |
| `ai_services/audio_validators.py` | Validates speech file extension, MIME type, signature, configured size and WAV duration. |
| `SPEECH_TO_TEXT_SETUP.md` | Groq free-tier guard, setup, endpoint, browser fallback and testing instructions. |
| `ai_services/image_enhancement.py` | Disabled image-refinement integration point; no external image provider is called during cleanup. |
| `ai_services/models.py` | Persisted processing state, outputs, and safe error codes/messages. |
| `*/migrations/` | Database schema changes generated from the models. |
| `*/tests.py` | Django REST Framework endpoint tests using isolated test databases. |

## PostgreSQL data model

All rows are read and written through Django models and the Django ORM. Supabase Storage receives image bytes; PostgreSQL stores object keys/URLs and metadata only.

| Model | Relationships and database protections |
|---|---|
| `accounts.User` | Unique normalized email; role is restricted by a database check to `artisan` or `customer`. DRF/JWT handles application identity and authorization. |
| `artisans.ArtisanProfile` | One-to-one with User, cascading on account deletion; trigram GIN indexes on display name and craft support substring search. |
| `products.Category` | Unique name and slug; referenced by Product with `PROTECT` so a category in use cannot be deleted accidentally. |
| `products.Product` | Belongs to a user; optional category while draft; stores the original artisan speech in a write-only API field; database check requires price greater than zero. Composite B-tree index supports published/category/date listings. Trigram GIN indexes support `icontains` search over title and description. `published_at` is set on first publication. |
| `products.ProductImage` | Belongs to a product and cascades with it. Stores original/enhanced storage fields and URLs, MIME type, JSON metadata, upload timestamp, and checked processing status (`pending`, `processing`, `completed`, `failed`). `ProductImageStorage` stores file bytes in Supabase Storage. |
| `products.Product.published_at` | Set when an owner publishes a product. The owner's explicit publish action is approval; public marketplace queries include only rows with `is_published=True`. |
| `integrations.MarketplaceConnection` | Unique seller/marketplace connection state and account label. It stores no tokens; external connections remain disconnected until an authorized connection flow exists. |
| `integrations.MarketplaceListing` | One row per product/channel; stores external status/ID/URL and a safe product snapshot. A unique constraint prevents duplicate channel mappings. |
| `integrations.MarketplaceSyncLog` | Append-only result and safe metadata for native publication and manual exports. Credentials and signed image URLs are not stored in logs. |
| `ai_services.AIProcessingJob` | Belongs to the requesting user; optional product/image references become null if those records are removed. Kind and processing status are checked; requester/status/time is indexed. |
| `enquiries.Enquiry` | Customer and artisan User references; optional Product reference becomes null if the product is removed. Database checks keep participants distinct and status valid; artisan/status/time is indexed for inbox reads. |
| `opportunities.Opportunity` | Created by a User; checks require at least one position and a positive optional budget. Open/type/date is indexed for listing. |
| `opportunities.Application` | Links an artisan User to an Opportunity; a unique constraint prevents duplicate applications. Status is checked and applicant/date is indexed for application history. |

The `marketplace` app has no separate database model: its public endpoints query `Product`, `Category`, `ArtisanProfile`, and `ProductImage` directly.

## Endpoint overview

All paths are under `/api/`. JWT protected routes require `Authorization: Bearer <access-token>`.

| Method/path | Access | Operation |
|---|---|---|
| `GET /api/health/` | Public readiness probe | Checks database and cache availability; returns a generic status without infrastructure details. |
| `POST /accounts/register/` | Public | Create an artisan or customer account. |
| `POST /accounts/login/` | Public | Email/password login; returns access/refresh tokens and user role. |
| `POST /accounts/refresh/` | Public with refresh token | Rotate/refresh JWTs. |
| `POST /accounts/logout/` | Authenticated | Blacklist the supplied refresh token. |
| `GET, PATCH /accounts/me/` | Authenticated | Read or update the current user's name. |
| `GET /artisans/`, `GET /artisans/{id}/` | Public | Browse artisan profiles; phone numbers are not serialized publicly. |
| `GET, POST, PATCH /artisans/profile/` | Artisan | Read, create, or update the signed-in artisan profile. |
| `GET, POST /products/`; `GET, PATCH, PUT, DELETE /products/{id}/` | Artisan owner | Manage the caller's products. A foreign product is not visible through this API. |
| `POST /products/{id}/publish/`, `POST /products/{id}/unpublish/` | Artisan owner | Publish after title, description, active category, price, inventory, and image checks; repeat publication is idempotent. |
| `GET /products/published/` | Public | Paginated list of CraftBridge-published products. |
| `POST /products/{id}/images/` | Artisan owner | Upload a validated JPEG, PNG, or WebP image. |
| `PATCH /products/images/{image_id}/selection/` | Image owner | Set `variant` to `original` or `enhanced` for the listing. |
| `GET /products/images/{image_id}/enhanced/download/` | Image owner | Download the stored enhanced image through Django. |
| `GET /marketplace/products/?search=&category=` | Public | Search published products; `category` accepts a category slug or ID. |
| `GET /marketplace/products/{id}/` | Public | Published product details with artisan and image data. |
| `GET /marketplace/categories/` | Public | Active catalog categories, seeded by migration and maintainable in Django admin. |
| `GET /integrations/marketplaces/?product_id={id}` | Artisan product owner | Lists six destinations and their actual connection/listing states. |
| `GET /integrations/listings/?product_id={id}` | Artisan product owner | Lists persisted channel mappings for the product. |
| `POST /integrations/marketplaces/{channel}/export/` | Artisan product owner | Creates a known-fields-only JSON export for a CraftBridge-published product. It does not submit anything externally. |
| `GET, POST /opportunities/` | Public read; customer create | Browse open work opportunities or create one. |
| `GET, PATCH, DELETE /opportunities/{id}/` | Opportunity owner | Retrieve or manage the customer's opportunity. |
| `POST /opportunities/{id}/apply/` | Artisan | Apply once to an open opportunity. |
| `POST /opportunities/{id}/close/` | Opportunity owner | Close an opportunity to new applications. |
| `GET /opportunities/applications/` | Authenticated | List the caller's applications (artisan) or applications to owned opportunities (customer). |
| `PATCH /opportunities/applications/{id}/` | Opportunity owner | Set application status to `in_review`, `accepted`, or `rejected`. |
| `POST /opportunities/applications/{id}/withdraw/` | Applicant | Withdraw an open application. |
| `GET, POST /enquiries/` | Authenticated read; customer create | Read the caller's inbox/sent enquiries or contact an artisan. |
| `GET /enquiries/{id}/` | Customer or artisan participant | Read an enquiry. Other users receive 404. |
| `PATCH /enquiries/{id}/` | Target artisan | Mark read/closed or send a response. |
| `POST /ai/enhance/` | Owning artisan | Retained for compatibility; returns HTTP 503 until the Hugging Face integration is implemented. |
| `POST /ai/transcribe/` | Authenticated artisan | Sends validated audio to Groq Whisper Large V3 after the Free-tier confirmation gate; translates non-English audio from the original recording. |
| `POST /ai/transcribe-audio/` | Authenticated artisan | Existing compatibility endpoint; the React Product Studio uses `/ai/transcribe/`. |
| `POST /ai/generate-description/` | Authenticated artisan | New contract: sends reviewed transcription and optional details to Groq GPT-OSS 120B and returns an unsaved structured draft. Legacy `product_id` requests remain supported. |
| `POST /ai/estimate-price/` | Authenticated artisan | Calculates an indicative INR range from artisan-entered costs; no ML model or market lookup is used. |
| `POST /ai/generate-listing/` | Authenticated artisan | Legacy generic-provider endpoint; the current Voice Product Studio uses `/ai/generate-description/`. |
| `GET /ai/jobs/`, `GET /ai/jobs/{id}/` | Authenticated job owner | Poll persisted processing status/result/error. |

## Sample requests and responses

Register an artisan (password must pass Django's configured validators):

```http
POST /api/accounts/register/
Content-Type: application/json
```

```json
{
  "email": "anaya@example.com",
  "password": "ExamplePassphrase!274",
  "first_name": "Anaya",
  "last_name": "Rao",
  "role": "artisan"
}
```

```json
{
  "id": 1,
  "email": "anaya@example.com",
  "first_name": "Anaya",
  "last_name": "Rao",
  "role": "artisan"
}
```

Login and use its access token:

```http
POST /api/accounts/login/
Content-Type: application/json
```

```json
{ "email": "anaya@example.com", "password": "ExamplePassphrase!274" }
```

```json
{
  "refresh": "<refresh-token>",
  "access": "<access-token>",
  "user": {
    "id": 1,
    "email": "anaya@example.com",
    "first_name": "Anaya",
    "last_name": "Rao",
    "full_name": "Anaya Rao",
    "role": "artisan",
    "date_joined": "2026-12-11T10:00:00Z"
  }
}
```

Create a product with `Authorization: Bearer <access-token>`:

```http
POST /api/products/
Content-Type: application/json
```

```json
{
  "title": "Terracotta lamp",
  "description": "Hand-shaped and fired in a wood kiln.",
  "category": 3,
  "price": "1250.00",
  "stock_quantity": 4
}
```

```json
{
  "id": 24,
  "owner_id": 1,
  "category": 3,
  "category_detail": { "id": 3, "name": "Pottery", "slug": "pottery", "description": "" },
  "title": "Terracotta lamp",
  "description": "Hand-shaped and fired in a wood kiln.",
  "price": "1250.00",
  "stock_quantity": 4,
  "is_published": false,
  "images": [],
  "created_at": "2026-12-11T10:00:00Z",
  "updated_at": "2026-12-11T10:00:00Z"
}
```

Search the public marketplace:

```http
GET /api/marketplace/products/?search=lamp&category=pottery
```

Marketplace responses are paginated (`count`, `next`, `previous`, `results`), and contain only published database records.

Upload an image as `multipart/form-data` using a form field named `image`. Django/Pillow verify the image content and format rather than trusting the filename or request MIME type. The default maximum is 10 MiB. Each image row stores its ID, product ID, original/enhanced object URLs, MIME image type, upload timestamp, processing status, dimensions, byte size, and format. Image bytes are written to Supabase Storage in production; only object keys/URLs and metadata are stored in PostgreSQL.

When AI is not configured, an AI request returns `503` and persists a failed job, for example:

```json
{
  "id": 8,
  "kind": "description_generation",
  "status": "failed",
  "product": 24,
  "product_image": null,
  "input_payload": { "product_id": 24, "language": "English", "tone": "warm and informative" },
  "result_payload": {},
  "error_code": "integration_not_configured",
  "error_message": "The AI provider is not configured.",
  "created_at": "2026-12-11T10:00:00Z",
  "updated_at": "2026-12-11T10:00:00Z",
  "finished_at": "2026-12-11T10:00:00Z"
}
```

## Storage and AI integrations

Copy `backend/.env.example` to `backend/.env` and provide secrets through the environment or secret manager in deployment. Never commit `.env`.

For production image storage, create the configured Supabase Storage bucket and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_BUCKET`. Buckets are treated as private by default: Django uses authenticated server reads and returns short-lived signed image URLs, refreshed when product or AI job responses are serialized. Set `SUPABASE_BUCKET_PUBLIC=true` only when every object in the bucket is intended to be publicly readable. The service role key is used only by Django; never expose it in the React app. Empty Supabase values use local filesystem storage for development/tests. Supabase upload failures return a service error and do not create a successful image record.

### Product image refinement

Product uploads continue through `POST /api/products/{product_id}/images/`. Django validates image type, size, and dimensions, and stores the original in the configured Supabase Storage bucket. Refinement always writes a separate enhanced object; it never replaces the original. Artisans can compare, zoom, download, and select either image for the listing.

`POST /api/ai/enhance/` accepts `{ "image_id": 123, "operation": "auto", "desired_increase": 2 }` and requires an authenticated artisan who owns the image. The supported operations are `auto`, `restore`, `upscale`, and `low_light`. `restore` and `upscale` use the configured Real-ESRGAN Space; `low_light` uses the configured Zero-DCE Space. `auto` samples image brightness and sends the image to exactly one Space: Zero-DCE below a mean grayscale brightness of 55/255, otherwise Real-ESRGAN. Django uploads the image to the Space's Gradio queue, persists its remote job ID, and returns HTTP 202. The React Studio polls the existing authenticated `/api/ai/jobs/{id}/` endpoint. Django retrieves and validates the completed image, stores it separately, and records status, provider/model, remote job ID, and processing metadata in PostgreSQL. Provider credentials and the remote Space/session details remain server-side.

Configure only these image refinement variables in `backend/.env` (the values shown for the Space IDs are the verified public Spaces):

```dotenv
HF_TOKEN=<optional server-side Hugging Face token>
HF_REALESRGAN_SPACE=Nick088/Real-ESRGAN_Pytorch
HF_ZERODCE_SPACE=GreazySpoon/Zero-DCE
```

The token is optional for the verified public Spaces, remains server-side when set, and is never returned by the API. No local inference package or paid provider is used. A Space that is sleeping, unavailable, rate-limited, or returns an invalid image produces an explicit API error; the original remains available. The enhancement endpoint is limited to 10 requests per artisan per hour. Generic `AI_PROVIDER_URL` and `AI_PROVIDER_API_KEY` remain for the separate text and voice AI services.
### Supabase PostgreSQL connection and pooling

`SUPABASE_DB_URL` is separate from `SUPABASE_URL`: the former is the database connection URI (including the database password), while the latter is the project API URL used for Storage. Put the URI in a secret manager or the ignored local `.env`; never commit or print it.

Choose the connection mode from the Supabase **Connect** dialog and set `SUPABASE_DB_POOL_MODE` to match it:

- `direct`: long-running backend on a network that can reach the project's direct endpoint (IPv6 unless the project has IPv4 enabled). Use this mode for migrations.
- `session`: backend on an IPv4-only host. Supabase's session pooler has a finite client-slot limit shared by all app instances; Django defaults to closing the connection after each request (`DB_CONN_MAX_AGE=0`). Increase only when the total worker/thread/replica connection budget is known.
- `transaction`: serverless/short-lived workers using the transaction pooler. Django sets `CONN_MAX_AGE=0` and Psycopg `prepare_threshold=None` for this mode.

The app relies on Supabase's managed pooler where selected; it does not start a second Django/Psycopg pool. For Supabase session-pooler URIs, `DB_CONN_MAX_AGE` defaults to `0` so idle app workers do not retain scarce session slots; transaction pooling also forces `0`. Direct/non-Supabase PostgreSQL retains a production default of 60 seconds and health-checks reused connections. TLS is required for Supabase database hosts; `DB_SSLMODE` is available for non-Supabase PostgreSQL.

Example deployment environment (values must come from your own Supabase project and secret manager):

```dotenv
DJANGO_DEBUG=false
DJANGO_SECRET_KEY=<long-random-secret>
DJANGO_ALLOWED_HOSTS=api.example.com
CORS_ALLOWED_ORIGINS=https://craftbridge.example.com
PUBLIC_WEB_URL=https://craftbridge.example.com
CSRF_TRUSTED_ORIGINS=https://craftbridge.example.com
SUPABASE_DB_URL=<connection-uri-from-supabase-connect>
SUPABASE_DB_POOL_MODE=session
DB_CONN_MAX_AGE=0
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<server-only-storage-key>
SUPABASE_BUCKET=craftbridge-products
SUPABASE_BUCKET_PUBLIC=false
SUPABASE_SIGNED_URL_TTL=3600
REDIS_URL=<private-redis-url>
GROQ_API_KEY=<server-only-Groq-key>
GROQ_MODEL=openai/gpt-oss-120b
GROQ_API_BASE_URL=https://api.groq.com/openai/v1
GROQ_MAX_TOKENS=1000
GROQ_TEMPERATURE=0.3
GROQ_TIMEOUT=30
```

For a transaction pooler connection, copy the transaction-mode URI (normally port `6543`) from Supabase, set the mode to `transaction`, and keep Django's connection age at zero. If the session pooler's client limit is still reached under concurrent requests, use the transaction pooler for app traffic and reserve direct/session access for migration operations. Include all workers, threads, replicas, and other apps using the same pooler in the session-client budget. The Django `User` model, SimpleJWT login/refresh/logout, and DRF permissions remain the only application authentication system; this integration does not add Supabase Auth.

The configurable AI HTTP provider is retained for the existing description-job and legacy voice-listing APIs:

- `POST {AI_PROVIDER_URL}/description-generation/` with `{ "product": { ... }, "language": "...", "tone": "..." }`, returning `{ "description": "..." }`.
- `POST {AI_PROVIDER_URL}/product-listing-generation/` with `{ "english_transcription": "...", "output_language": "English", "required_fields": ["title", "description", "category", "tags", "keywords"], "instructions": "..." }`, returning those five fields as a JSON object. Tags and keywords must each be arrays of strings.

Those legacy calls validate provider responses before storing their job results. Configure `AI_PROVIDER_URL` and `AI_PROVIDER_API_KEY` only if those older endpoints are still needed. The current Voice Product Studio listing flow uses the direct Groq integration below and does not create a product or AI job when generating a draft.

### Product price estimation

`POST /api/ai/estimate-price/` is authenticated and restricted to artisans. It accepts a category and material label, non-negative material/labour/other costs in INR, production hours, `simple` / `medium` / `complex` complexity, an optional desired profit margin in percent, and up to ten optional comparable prices. It rejects negative numbers, individual or combined costs above ₹10,000,000, production time above 1,000 hours, and margins above 300%. The endpoint is limited to 30 requests per artisan per hour.

Calculation: `base_cost = material_cost + labour_cost + additional_expenses`; each estimate is `base_cost × (1 + margin)`. If the artisan supplies `profit_margin`, that percentage is the recommended margin and configured spreads define the lower and upper range in percentage points. If omitted, the configured default margin is used. Prices are rounded to paise. Labour cost is treated as the total labour amount; production hours and complexity are explanatory context and do not add a second labour charge or an uncalibrated premium. Comparable prices supplied by the artisan are shown as unverified context only; no market prices are fetched or invented.

The illustrative defaults produce 20%, 35%, and 50% margins when no desired margin is supplied. Configure them through the backend environment:

```dotenv
PRICE_ESTIMATE_DEFAULT_PROFIT_MARGIN=0.35
PRICE_ESTIMATE_MIN_MARGIN_SPREAD=0.15
PRICE_ESTIMATE_MAX_MARGIN_SPREAD=0.15
```

Example request:

```json
{
  "category": "Home Decor",
  "material": "Teak wood",
  "material_cost": 500,
  "labour_cost": 300,
  "additional_expenses": 100,
  "production_hours": 5,
  "complexity": "medium",
  "profit_margin": 30,
  "comparable_market_prices": [1100, 1400]
}
```

Authenticated request:

```sh
curl -X POST http://localhost:8000/api/ai/estimate-price/ \
  -H "Authorization: Bearer <artisan-access-token>" \
  -H "Content-Type: application/json" \
  -d '{"category":"Home Decor","material":"Teak wood","material_cost":500,"labour_cost":300,"additional_expenses":100,"production_hours":5,"complexity":"medium","profit_margin":30,"comparable_market_prices":[1100,1400]}'
```

Example response for that input:

```json
{
  "success": true,
  "currency": "INR",
  "minimum_price": 1035.0,
  "maximum_price": 1305.0,
  "recommended_price": 1170.0,
  "pricing_method": "cost_based",
  "confidence": "indicative",
  "explanation": [
    "Base cost is ₹900.00: materials ₹500.00, labour ₹300.00, and additional expenses ₹100.00.",
    "The recommended price applies 30.00% profit over those supplied costs; the range uses configurable margins around your requested profit margin.",
    "Category: Home Decor. Material: Teak wood. Production time: 5 hours. Complexity: medium.",
    "Production time and complexity are shown as context; labour cost is treated as the total labour amount you entered, so hours are not multiplied into the cost a second time.",
    "This is indicative cost-based guidance, not a trained model or a guaranteed market price.",
    "You supplied comparable prices from ₹1,100.00 to ₹1,400.00. They are unverified user inputs and are displayed for context only; they do not change this estimate."
  ]
}
```

The Artisan Voice Product Studio displays the estimate beside its editable final selling-price field. The artisan must click **Use recommended price** to copy it, can edit the amount, and must separately save or publish. Estimation never saves or publishes a product.

The Django schema has current asking prices in `Product.price` but no order, sale, realized-price, or units-sold model. Asking prices alone are not reliable supervised labels, so no regression model was trained or claimed. To support future ML, collect actual transaction prices and sale outcomes with the related product and cost features, then validate held-out predictions using MAE, RMSE, and R².

### Voice-to-product listing

The Artisan Voice Product Studio at `/artisan/products/voice` records audio in the browser or accepts an audio file. Its authenticated Axios requests use the existing JWT. Groq Whisper Large V3 handles speech recognition and, for non-English audio, translation from the original recording. The existing transcription path is retained as a compatibility route with its prior response shape. Both are artisan-only and share the same validation, rate limit, and free-tier confirmation guard:

| Method/path | Request | Result |
|---|---|---|
| `POST /api/ai/transcribe/` | `multipart/form-data`, field `audio` | `{ "success": true, "detected_language": "ta", "original_transcription": "...", "english_transcription": "...", "translated": true, "provider": "groq" }` |
| `POST /api/ai/transcribe-audio/` | `multipart/form-data`, field `audio` | Compatibility response: `{ "status": "succeeded", "transcript": "...", "detected_language": "ta" }` |
| `POST /api/ai/translate-to-english/` | `{ "text": "...", "source_language": "ta-IN" }` | `{ "status": "succeeded", "english_text": "...", "translated": true }` |
| `POST /api/ai/generate-description/` | `{ "transcription": "...", "additional_details": { "artisan_notes": "..." } }` | `{ "success": true, "title": "...", "description": "...", "category": "...", "tags": [], "keywords": [] }` |
| `POST /api/ai/estimate-price/` | Category, material, costs, hours, complexity; optional margin and comparisons | `{ "success": true, "currency": "INR", "minimum_price": 1035.0, "maximum_price": 1305.0, "recommended_price": 1170.0, "pricing_method": "cost_based", "confidence": "indicative", "explanation": [] }` for ₹900 total costs and a 30% requested margin |
| `POST /api/ai/generate-listing/` | `{ "english_transcription": "..." }` | Legacy generic-provider response: `{ "status": "succeeded", "title": "...", "description": "...", "category": "...", "tags": [], "keywords": [] }` |

If speech recognition identifies English, translation is skipped. Otherwise Groq translates the original audio; if that fails, the source transcript is preserved for manual recovery. The Studio sends the reviewed English text to Groq GPT-OSS 120B, which returns a JSON-mode draft. Django validates the exact five fields and does not store the generated response in a product or AI job. The artisan reviews and edits the fields, selects an existing catalog category, enters their own price, then explicitly approves by saving a draft or publishing. The original speech is stored in `Product.source_transcription` only at that approval step and is write-only through the product API. Product `tags` and `keywords` are stored as JSON arrays; migration `products.0004_product_keywords_product_tags` adds those fields, and `products.0006_product_source_transcription` adds the transcript field without changing existing products.

Groq settings reuse `GROQ_API_KEY`; no second key is needed. Keep the key in the backend environment only. Groq supports JSON Object Mode for GPT-OSS 120B and lists per-token pricing on the [model page](https://console.groq.com/docs/model/openai/gpt-oss-120b) and [structured output documentation](https://console.groq.com/docs/structured-outputs). Keep usage within the organization’s Free-tier limits and do not enable billing. The endpoint is artisan-authenticated and limited to 10 requests per hour per user. Request size is bounded by a 16,000-character transcription, up to 10 supplemental text details of 500 characters each, and a 1,000-token response default.

Example request:

```sh
curl -X POST http://localhost:8000/api/ai/generate-description/ \
  -H "Authorization: Bearer <artisan-access-token>" \
  -H "Content-Type: application/json" \
  -d '{"transcription":"This is a handmade teak wood lamp. It has a traditional design and takes three days to make.","additional_details":{}}'
```

The existing `product_id` request shape remains available for older clients and continues to create its prior `AIProcessingJob`; the Voice Product Studio uses the transcription contract above.

Apply the new fields with `python manage.py migrate` in each environment before using save/publish with generated tags and keywords. The frontend's voice AI requests allow up to 150 seconds to accommodate provider processing; the server-side AI adapter has a 120-second provider timeout.

## Migrations and tests

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py check
python manage.py test
python manage.py spectacular --validate --file openapi.yaml
```

All model changes are represented by migrations in their owning apps. PostgreSQL migrations create `pg_trgm` and GIN trigram indexes for substring product/artisan searches; the migration skips PostgreSQL-only indexes on SQLite. The existing `(is_published, category, created_at)` B-tree index and unique category slug support marketplace category filtering and ordering.

Offline tests use an isolated SQLite test database when both database URI variables are unset:

```powershell
python manage.py test
```

To exercise the schema against Supabase, set `SUPABASE_DB_URL` to a direct or session-mode URI, then run `python manage.py check --database default`, `python manage.py migrate --check`, and `python manage.py test`. Django's test runner creates a separate test database, so the Supabase role must have permission to create it. Review production migrations with `python manage.py migrate --plan` before applying them. The documented test commands use isolated SQLite and do not make changes to Supabase.

## Production readiness

Production settings require explicit Django hosts, HTTPS frontend origins, a public frontend URL, Supabase PostgreSQL and Storage settings, and a shared Redis cache for rate limits. [`DEPLOYMENT.md`](DEPLOYMENT.md) describes the environment, Gunicorn/WhiteNoise setup, one-time migration process, readiness probe, and release checks. `GET /api/health/` checks database and cache availability without returning connection details. The test settings isolate CI from Supabase and all external AI providers.

## Marketplace publishing

CraftBridge publishing requires an active category, title, description, positive price, at least one item in stock, and at least one stored product image. The publish action is owner-scoped and idempotent. It records `published_at` and a CraftBridge `MarketplaceListing`; published products become available through the public marketplace API and `/marketplace/products/{id}` frontend route. Unpublishing removes them from those querysets.

`GET /api/integrations/marketplaces/?product_id={id}` returns the six destination states for an artisan-owned product. `POST /api/integrations/marketplaces/{channel}/export/` prepares a JSON export for an already-published product. It sends no request to a third-party marketplace and records `manual_action_required` in the channel listing and sync log. Image URLs in exports are freshly resolved signed URLs and are not persisted in export snapshots or logs.

Amazon and Flipkart have official seller APIs, but CraftBridge has no approved public application or seller authorization credentials. ONDC participation requires Seller Network Participant onboarding. Indiahandmade and Makers India currently use manual seller-portal workflows here because an authorized product publishing API was not verified for this project. No external listing, price sync, or inventory sync is claimed. See [`MARKETPLACE_INTEGRATION_REPORT.md`](MARKETPLACE_INTEGRATION_REPORT.md).
