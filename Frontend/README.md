# BRUTE|FIT Frontend

React 19 + Vite + Tailwind CSS 4 frontend for the BRUTE|FIT gym platform.
The API lives in `../Backend/project` (see `../Backend/project/README.md` for backend setup).

## Local setup

```powershell
npm ci
Copy-Item .env.local.example .env.local
npm run dev
```

- Dev server: `http://localhost:5173` (Vite default)
- API: `VITE_API_BASE_URL=http://127.0.0.1:8000/api` from `.env.local` — the Django backend must be running (`python manage.py runserver` in `Backend/project`) for enquiries, logins and the admin/platform portals to work. Public pages fall back to their bundled catalogue data when the API is unreachable.

## Portals

| Portal | Entry route |
|---|---|
| Public website | `/`, `/about`, `/services`, `/trainers`, `/membership`, `/gallery`, `/contact` |
| Gym Admin | `/cage-admin` → `/gym-admin/*` |
| Super Admin (SaaS platform) | `/saas-login` → `/super-admin/*` |

Members are records managed inside the Gym Admin panel only — there is no member login or member portal.

## Commands

```powershell
npm run dev       # local development server
npm run build     # production bundle into dist/
npm run lint      # oxlint
npm test          # Vitest unit + integration suite (API boundary is mocked)
npm run preview   # serve the production bundle locally
```

## Configuration

- `VITE_API_BASE_URL` — API base URL. If unset, localhost builds default to `http://127.0.0.1:8000/api` and non-localhost builds use same-origin `${window.location.origin}/api` (see `.env.production.example`).
- JWT access/refresh tokens are kept in `localStorage` under per-scope keys (`brutefit_admin_*`, `brutefit_platform_*`) and refreshed automatically on 401 (see `src/services/apiClient.js`).

## Deployment

The supported single-club production setup is documented in [`../deploy/README.md`](../deploy/README.md). It builds the frontend into Nginx and proxies `/api/` to Django on the same HTTPS domain. Direct refreshes on SPA routes fall back to `index.html`.
