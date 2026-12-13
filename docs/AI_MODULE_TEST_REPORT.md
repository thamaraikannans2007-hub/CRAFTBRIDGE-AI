# AI Module Test Report

## QA run

The AI test suite passed: **64 tests** under `config.test_settings`; it is also part of the **158-test** full Django run. External provider behavior is mocked in these automated tests. No live Groq or Hugging Face inference was sent, no external quota was consumed, and no provider secret was printed.

Coverage includes input validation, price-estimation calculations and bounds, usage limits, demo access, transcription request errors/timeouts/provider status mapping, listing response validation, and image enhancement service error handling. The isolated test DB is SQLite, so these tests do not prove live Supabase Storage or PostgreSQL persistence.

## Module status

| Module | Local automated result | Live provider result |
|---|---|---|
| Image enhancement | **PASS, mocked/service tests** | **NOT TESTED** |
| Speech-to-text | **PASS, mocked/service tests** | **NOT TESTED** |
| Translation | **PARTIAL** — optional generic text provider configuration is not proven here | **NOT TESTED** |
| Product description/listing generation | **PASS for mocked Groq path; legacy generic provider path remains configuration-dependent** | **NOT TESTED** |
| Product price estimation | **PASS** — deterministic cost-based calculation; not a trained ML model | **N/A** |

The test results do not establish a complete live AI → Supabase → frontend workflow.
