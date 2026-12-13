# Project structure reorganization report

## Original layout

The repository root contained the React/Vite application (`src/`, `public/`, `index.html`, `package.json`, its lockfile, and Vite/TypeScript/Tailwind/PostCSS configuration) alongside the Django project in `backend/`. Product documentation, `.github/`, and `.gitignore` were shared at the root. The root also contained ignored/generated `node_modules/` and `dist/` directories and the Google Stitch reference project.

## New layout

```text
CraftBridge_AI/
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- .env.example
|   |-- index.html
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.ts
|   |-- tsconfig.json
|   |-- tsconfig.app.json
|   |-- postcss.config.js
|   |-- tailwind.config.cjs
|-- backend/                 # Existing Django project, unchanged
|-- .github/                 # Shared CI configuration
|-- .gitignore
|-- docs/                    # All project Markdown files, in one folder
|   |-- README.md
|   |-- BACKEND_README.md
|   |-- ... 20 other Markdown files
```

The Stitch reference directory remains otherwise intact; its Markdown design-system guide was moved into `docs/` with the other documentation. Existing root `node_modules/` and `dist/` were not moved into either application directory. The `frontend/dist/` output and TypeScript cache created for the build verification were removed after the successful build; no source files were deleted. The backend `.env` and `.env.example` remain in `backend/`.

The existing `.playwright-mcp/` workspace directory was also left in place. All 22 project Markdown files are now directly inside `docs/`. The former `backend/README.md` is named `BACKEND_README.md`, and the Stitch `design_system.md` is named `STITCH_DESIGN_SYSTEM.md` to avoid filename collisions and clarify its purpose. The project overview is now `docs/README.md`.

## Files moved

- `src/` → `frontend/src/`
- `public/` → `frontend/public/`
- Root Vite `.env.example` → `frontend/.env.example`
- `index.html`, `package.json`, and `package-lock.json` → `frontend/`
- `vite.config.ts`, `tsconfig.json`, and `tsconfig.app.json` → `frontend/`
- `postcss.config.js` and `tailwind.config.cjs` → `frontend/`

### Markdown consolidation

- Moved all 20 root Markdown documents, `backend/README.md`, and the Stitch `design_system.md` into `docs/`.
- Renamed the two non-root documents to `BACKEND_README.md` and `STITCH_DESIGN_SYSTEM.md` so every Markdown file resides directly in one folder without collisions.
- Updated relative Markdown links to the backend/frontend environment examples and to other project documents. Commands and source paths remain rooted at the repository unless explicitly run after `cd`.

There was no `tsconfig.node.json` in the original repository, so none was created. Relative imports and config globs remain valid because the application source and its configuration moved together.

## Configuration and documentation changes

- `.github/workflows/ci.yml`: frontend install, build, and audit run from `frontend/`; npm cache uses `frontend/package-lock.json`. Backend jobs still run from `backend/`.
- `README.md`, `CONTRIBUTING.md`, `TESTING.md`, and `SPEECH_TO_TEXT_SETUP.md`: frontend commands and source paths now point to `frontend/`.
- `DEPLOYMENT.md`: documents Vercel root `frontend` and Render root `backend`, with commands taken from the existing npm scripts, Django requirements, and Gunicorn dependency.
- `BUG_FIX_REPORT.md` and `FRONTEND_TEST_REPORT.md`: corrected source file paths.
- `docs/README.md`, `docs/DEPLOYMENT.md`, and `docs/BACKEND_README.md`: internal documentation links point to their new locations.
- `.gitignore` remains at the root. Its existing patterns ignore `node_modules/`, `dist/`, and environment files while allowing `.env.example` files.

No frontend route, API endpoint, backend setting, model, migration, or authentication behavior was changed. The frontend API client still defaults to `/api`; Vite's development proxy still targets `VITE_API_PROXY_TARGET` or `http://127.0.0.1:8000`. The moved `frontend/.env.example` contains the existing public Vite settings only.

## Verification results

| Check | Result |
|---|---|
| Frontend production build from `frontend/` (`npm.cmd run build`) | Passed; TypeScript build and Vite production build completed, transforming 150 modules. |
| Frontend test script | No frontend test script is defined in `package.json`; build is the available frontend verification. |
| Django system check using isolated test settings | Passed: no issues. |
| Django migration drift check | Passed: no changes detected. |
| Django test suite using isolated SQLite test settings | Passed: 112 tests. The test runner destroyed its temporary test database; production/Supabase configuration was not used. |
| Frontend API base and Vite proxy configuration | Confirmed unchanged and still relative to the Django `/api` routes. |
| Root frontend source/config leftovers | None; the frontend source and configuration are under `frontend/`. |
| Reorganized source inventory | 57 files under `frontend/src/` and 1 file under `frontend/public/`. |

## Deployment preparation and remaining manual actions

- **Vercel:** set Root Directory to `frontend`, Install Command to `npm ci`, Build Command to `npm run build`, and Output Directory to `dist`. Set `VITE_API_BASE_URL` to the deployed Django API URL.
- **Render:** set Root Directory to `backend`, Build Command to `python -m pip install -r requirements.txt`, and Start Command to `gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120`. Configure backend environment variables in Render's secret/environment settings.
- Review and run database migrations as a deliberate deployment step against the intended database; do not run them automatically at every worker startup.
- Configure production CORS/CSRF origins and frontend/backend URLs in the hosting dashboards.
- No GitHub push or deployment was performed.
