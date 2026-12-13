# AI Module Test Report

Automated backend tests use mocked provider responses where applicable. No external AI quota was consumed in this QA run.

| Module / path | Local result | Live result | Notes |
|---|---|---|---|
| Image enhancement — `POST /api/ai/enhance/` | **PASS, automated coverage** | **NOT TESTED** | Provider/job validation and errors are covered by local tests. No Hugging Face inference, Supabase object upload, or browser before/after download was executed in this run. |
| Speech-to-text — `POST /api/ai/transcribe/` and `/api/ai/transcribe-audio/` | **PASS, automated coverage** | **NOT TESTED** | Groq client behavior is mocked. Microphone permission/recording, Tamil sample, real transcription, and current provider quota were not exercised. |
| Translation — `POST /api/ai/translate-to-english/` | **PARTIAL / WARNING** | **NOT TESTED** | English passthrough is local; non-English typed-text translation uses the optional generic text provider. `AI_PROVIDER_API_KEY` is absent in local backend configuration. Groq audio translation is a separate path in speech service. |
| Voice listing generation — `POST /api/ai/generate-listing/` | **PARTIAL / WARNING** | **NOT TESTED** | The compatibility endpoint uses the optional generic text provider; it is not proven operational because that credential is unset. The newer Groq description-draft path is tested separately. |
| Product description draft — `POST /api/ai/generate-description/` | **PASS, automated coverage** | **NOT TESTED** | Groq client response parsing, validation and errors are exercised with mocked responses. No real Groq request was sent. |
| Price estimation — `POST /api/ai/estimate-price/` | **PASS, automated coverage** | **NOT TESTED in browser** | Lightweight deterministic cost-based calculation is covered by backend tests; no trained ML or fabricated market data is claimed. |

## Workflow boundaries

The successful test suite does not establish a complete image → AI → Supabase → React workflow, live speech capture → transcription → translated listing → product save/publish, or external marketplace confirmation. Product pricing remains user-editable guidance and does not automatically publish products.

## Provider configuration observed without exposing values

- Hugging Face token presence: configured in local backend environment; no inference submitted.
- Groq API key presence and `GROQ_STT_FREE_TIER_CONFIRMED`: configured/true locally; this environment flag is not independent verification of provider billing or Render configuration.
- Optional generic `AI_PROVIDER_API_KEY`: absent locally. Legacy translation/listing and older description-job routes that depend on it need credentials/configuration or an explicitly approved provider migration.
- Supabase URL and service-role-key presence: configured locally; no storage request made.
