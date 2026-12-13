# Performance Test Report

## Local observation

In the isolated local browser run on `/artisan/home`, the browser Performance API reported a navigation duration of approximately **110 ms**. The visible account, product, and artisan-profile API resources recorded approximately **12–80 ms** each in the local Vite/Django development setup with SQLite and one seeded product.

These are single-run development-machine observations, not percentile measurements, production latency, or service-level objectives. Cache state, hardware, network, concurrency, PostgreSQL, storage, and external AI provider latency were not controlled.

## Required performance tests not run

| Test | Result | Reason |
|---|---|---|
| Multi-user/concurrent request load | **NOT TESTED** | No load generator or hosting environment used. |
| Query plan / PostgreSQL index behavior | **NOT TESTED** | No hosted PostgreSQL connection. |
| Image upload and Supabase storage duration | **NOT TESTED** | No storage upload performed. |
| Real image/STT/LLM provider duration | **NOT TESTED** | No quota-bearing provider calls. |
| Memory/CPU profiling or large-file stress | **NOT TESTED** | No production-like worker/runtime profile. |

The demo gate includes configurable hourly and concurrency caps, but their behavior under concurrent production traffic is not established by the local unit tests.
