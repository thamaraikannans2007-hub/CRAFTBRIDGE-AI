# Contributing to CraftBridge AI

## Local setup

1. Install Node.js 22 or newer and Python 3.14.
2. Install frontend packages with `cd frontend` and `npm ci`.
3. From the repository root, create a backend virtual environment in `backend/`, install `backend/requirements-dev.txt`, and copy `backend/.env.example` to `backend/.env`.
4. Keep provider keys, Django secrets, Supabase credentials, and real user data out of commits and frontend `VITE_*` variables. Local tests use isolated SQLite settings and do not need production credentials.
5. Run the checks in [`TESTING.md`](TESTING.md) before opening a pull request.

## Changes

- Keep changes focused and preserve the existing Google Stitch visual system and API response contracts.
- Add migrations only for model changes. Review generated migrations and their effect before applying them to any shared database.
- Never run tests or migration commands against production data. Use `config.test_settings` for backend tests.
- Do not add a license, new provider, or externally hosted integration without an explicit product decision.
- Pull requests should explain the behavior change, tests run, environment requirements, and any remaining external service setup.

The GitHub Actions workflow runs on pushes and pull requests to `main` and `master`. Protect the default branch and require the checks before merging after the repository is created.
