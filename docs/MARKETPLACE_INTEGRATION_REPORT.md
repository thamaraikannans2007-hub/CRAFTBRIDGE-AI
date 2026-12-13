# CraftBridge Marketplace Publishing Report

**Status date:** 13 December 2026  
**Scope:** CraftBridge publishing and honest channel-preparation workflows. No third-party credentials were used, and no external marketplace listing was created.

## Implemented

- Artisan-owned products can be selected on Sell Everywhere. Product title, description, category, price, inventory, and existing image URLs come from Django rather than hardcoded Stitch examples.
- CraftBridge publish validates title, description, an active category, positive selling price, non-zero inventory, and at least one stored image. The authenticated artisan must own the product. A repeated publish is idempotent.
- Published products are exposed through `GET /api/products/published/`, the existing public marketplace list/detail APIs, and the live React marketplace at `/marketplace` and `/marketplace/products/{id}`. Publish responses include the product ID, publication state/time, and frontend product URL.
- Unpublish removes the product from public marketplace queries.
- Channel overview, listing and sync-log records are seller-scoped. Database uniqueness prevents duplicate product/channel listings.
- Manual exports include only values already saved in CraftBridge. They do not invent SKU/GTIN, material, dimensions, weight, HSN, tax, country of origin, fulfillment, or return terms. Signed image URLs are regenerated for each export and excluded from persistent snapshots and logs.
- The page exposes copy/download JSON actions and verified seller portal/documentation links. It says the export has not been sent externally.

## Platform investigation

| Destination | Official capability found | CraftBridge state | What is required for direct publishing |
|---|---|---|---|
| CraftBridge | Existing Django product and public marketplace APIs | **WORKING** | Artisan login and a ready product |
| Indiahandmade | Official seller registration portal and seller product-upload guidance | **MANUAL ACTION REQUIRED** | Seller account/onboarding and portal-side upload; no authorized product API was verified for this project |
| Makers India | Official marketplace and seller handbook | **MANUAL ACTION REQUIRED** | Seller onboarding; no public authorized publishing API or bulk-upload interface was verified in accessible official material |
| ONDC | Seller Network Participant role and technical resources | **ONBOARDING REQUIRED** | Seller Network Participant onboarding, integration, and compliance. This is not a direct seller API switch |
| Flipkart | Official seller APIs for listings/orders; self-access and third-party authorization differ | **NOT CONNECTED; MANUAL EXPORT AVAILABLE** | Authorized third-party seller onboarding/authorization and approved app credentials. Self-access credentials must not be reused across sellers |
| Amazon | SP-API product/listing APIs exist | **NOT CONNECTED; MANUAL EXPORT AVAILABLE** | Developer onboarding, required role approval, public-app approval where applicable, and seller OAuth authorization |

Official references:

- [Flipkart API platform overview and authorization guidance](https://flipkart.github.io/fk-api-platform-docs/docs/intro)
- [Amazon SP-API onboarding](https://developer-docs.amazon.com/sp-api/docs/onboarding-overview) and [product listings guide](https://developer-docs.amazon.com/sp-api/lang-en_EN/docs/manage-product-listings-guide)
- [ONDC Seller Network Participants](https://www.ondc.org/pages/seller-network-participants.html) and [technical resources](https://resources.ondc.org/tech-resources)
- [Indiahandmade seller registration guide](https://www.indiahandmade.com/static/version1774002994/frontend/ESHILP/theme/en_US/images/SOP_Seller-Registration-English.pdf) and [seller terms](https://www.indiahandmade.com/terms-of-use-seller)
- [Makers India seller handbook](https://makersindia.in/seller-handbook/getting-started/about-makers-india-marketplace/)

## Security and data handling

- Marketplace views require JWT authentication and the artisan role. Product IDs are always resolved through the signed-in owner's queryset.
- No marketplace passwords, OAuth tokens, or app secrets are accepted by the UI or stored in PostgreSQL. A credential encryption/key-rotation subsystem is not enabled because no external OAuth connection flow is implemented.
- Manual export does not call external hosts. `external_listing_id` and `external_product_url` remain empty until an authorized provider confirms an actual listing.
- No external retries, inventory synchronization, price synchronization, Celery jobs, or fake provider-success responses are implemented.
- CraftBridge's explicit artisan publish action is the approval gate in the current product model. A separate staff moderation/approval workflow does not exist.

## API

- `POST /api/products/{id}/publish/` — validate and publish to CraftBridge.
- `POST /api/products/{id}/unpublish/` — remove from public CraftBridge listings.
- `GET /api/products/published/` — public published products.
- `GET /api/integrations/marketplaces/?product_id={id}` — seller-owned channel states.
- `GET /api/integrations/listings/?product_id={id}` — seller-owned persisted channel records.
- `POST /api/integrations/marketplaces/{channel}/export/` with `{"product_id": 123}` — prepare manual export only.

## Verification

- Django API suite: **100 tests passed** using isolated SQLite settings. Tests cover CraftBridge publication, image/category validation, ownership and role checks, idempotency, public visibility, manual export generation, draft rejection, and no-fake-external-publish behavior.
- Django system check: **passed**.
- Migration drift check: **no model changes missing migrations**.
- Frontend production build: **passed**.
- External marketplaces were not contacted. No sandbox credentials, seller approvals, fees, live inventory sync, or live external product listings were tested.

## Remaining before external integrations

1. Obtain approved public application access and seller authorization for Amazon and Flipkart before implementing their adapters.
2. Complete ONDC participant onboarding and certification before implementing network calls.
3. Confirm any Indiahandmade or Makers India partner/API/bulk-import access directly with those operators.
4. Add encrypted credential storage using the selected production secret manager, consented OAuth callbacks, token rotation/revocation, external status polling, and background inventory/price sync only after the corresponding integrations are authorized.
5. Review fees and platform terms with each seller. No fee-free claim is made.

This implementation was not deployed, and no production migration for the new integration tables or `published_at` field was applied.

The pending migrations are `products.0008_product_published_at` and `integrations.0001_initial`. Apply them with `python manage.py migrate` as part of an approved deployment before using the new publish/status endpoints against a database that has not received them.
