# API Test Report

## Executed locally

| Check | Result |
|---|---|
| Django system check with `config.test_settings` | **PASS** — no issues |
| Full Django suite / `scripts/run_qa.ps1 -Suite all` | **PASS** — 158 tests, 11.261 seconds through the Django fallback |
| Added QA contract and pricing tests | **PASS** — included in the 158-test run |
| AI service suite | **PASS** — 64 tests |
| Commerce/payment suite | **PASS** — 24 tests |
| Pricing service unit test | **PASS** — 1 test |
| Migration drift check | **PASS** — no changes detected |
| Backend OpenAPI schema validation | **WARNING** — command exited successfully, but `drf-spectacular` reported 99 schema warnings/errors across 23 APIViews that lack serializer annotations |
| CI-scope Ruff check | **PASS** |
| Expanded Ruff check including `commerce/` | **WARNING** — 10 unused-import (`F401`) findings in `commerce/serializers.py`, `commerce/services.py`, and `commerce/views.py` |
| Bandit | **PASS at configured medium/high threshold** — 24 low-severity findings, no medium/high findings |
| `pip-audit --local` | **BLOCKED** — advisory service could not be reached from this network |

All Django tests used the isolated SQLite configuration in `backend/config/test_settings.py`. No test used Supabase PostgreSQL, modified production data, called a live AI provider, or initiated a real payment. Provider interactions exercised by the existing tests are mocked.

The inventory is generated from Django's URL resolver by `backend/scripts/build_api_inventory.py`; it currently lists 66 unique API paths, registered methods, permission-derived access, and serializer contracts where a serializer is declared. For custom APIViews without a serializer, the inventory identifies the response as custom and points to the view source. These paths need schema declarations before the OpenAPI output can describe every request and response precisely.

## Pytest status

`pytest` and `pytest-django` are declared in `backend/requirements-dev.txt`, with isolated settings and markers in `backend/pytest.ini`. The active local virtual environment does not have pytest installed. Installing it was blocked because this environment cannot connect to PyPI. The one-command runner detected that condition and ran the full suite using Django's test runner; pytest itself and pytest marker selectors remain **not executed locally**.

## Coverage boundary

The suite exercises important account, role, product ownership, image validation/storage client behavior, marketplace, AI validation/provider error mapping, payment/auction/booking, and publishing workflows. It is not a request-by-request proof for every registered URL, every malformed payload, or every external infrastructure side effect.
