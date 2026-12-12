# BRUTE|FIT API

Django REST API for the BRUTE|FIT site. Local development uses MySQL/MariaDB (XAMPP) — the database is `brutefit_db` by default and must exist before migrating. Do not use the sample secret as a production deployment configuration.

## Local setup

Start MySQL (XAMPP Control Panel) and create the database once, e.g. in phpMyAdmin or the mysql client:

```sql
CREATE DATABASE brutefit_db CHARACTER SET utf8mb4;
```

From `Backend/project` (a ready venv already exists at `Backend\env`; create `.venv` below only if you need a fresh one):

```powershell
..\env\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Override the connection with `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` when needed (see `.env.example`).

The API listens at `http://127.0.0.1:8000/api/`. Create a Django staff/superuser account before using Admin login. Existing hardcoded demo credentials are no longer accepted.

For Vite, copy `Frontend/.env.local.example` to `Frontend/.env.local` (it already sets `VITE_API_BASE_URL=http://127.0.0.1:8000/api`) and restart Vite. The frontend sends form enquiries to the API and uses JWT for the Admin login.

## API routes

- `POST /api/auth/login/` — staff login; JSON `{ "identifier": "admin email or username", "password": "..." }`
- `POST /api/auth/refresh/` — refresh the access token
- `POST /api/public/enquiries/` — public Join/Contact lead submission
- `POST /api/public/analytics/page-views/` and `POST /api/public/analytics/page-views/<uuid>/duration/` — anonymous page activity (Global Privacy Control opt-out respected)
- `GET /api/public/plans/`, `/trainers/`, `/services/` — active public catalogue
- `GET /api/admin/dashboard/` — Admin summary
- `GET /api/admin/visitor-analytics/` — staff-only anonymous visitor report
- `/api/admin/enquiries/`, `/members/`, `/plans/`, `/trainers/`, `/services/`, `/subscriptions/`, `/payments/`, `/attendance/`, `/banners/`, `/gallery/`, `/content/`, `/club-settings/`, `/profile/` — authenticated Admin APIs

Admin endpoints require `Authorization: Bearer <access token>`. Only Django staff accounts can sign in. Set the deployment variables from `.env.example` in the hosting control panel; never commit real secrets. Configure the production hostname, frontend CORS origin, HTTPS and email credentials before deployment.

Persistent models cover enquiries, members, plans, subscriptions, payments, trainers, services, attendance, gallery image uploads, banners, homepage copy, club settings, admin audit records, notifications, SaaS plan records, and gym tenant records.

Members are gym records managed only by the Gym Admin (`/api/admin/members/`): there is no member login, member portal or member-facing API. Adding a member (directly or by converting an enquiry) only creates the member record (and, when a plan is chosen on convert, a subscription) — it does not create any login account.

The Super Admin sign-in is at `/saas-login`; it requires a Django superuser. The platform APIs store gym tenant records, approval status, SaaS plan pricing, and platform settings. This is the platform control panel and tenant registry. Gym member and operational records are not yet partitioned by tenant, and tenant onboarding does not yet provision an isolated gym workspace or owner account. Do not treat it as a production-ready multi-tenant deployment until that data isolation work is implemented.

The public website records anonymous analytics automatically on page load unless the visitor sends the Global Privacy Control signal (`navigator.globalPrivacyControl`), which opts them out. It stores a random first-party browser ID (rotated after 30 days), a session ID, page paths, approximate active time, device/browser category, an approximate city/region resolved server-side from the visitor IP, and a referral host or UTM source/campaign. Analytics records do not store raw IP addresses, full referrer URLs, names, or contact details. Device details are inferred from the User-Agent and are estimates. The Admin visitor report shows today's unique browsers, visits, active visitors (seen in the last five minutes), device breakdown, popular pages, and recent page visits. To remove records older than 90 days, schedule `python manage.py purge_visitor_analytics` to run daily in the deployment environment.

For the prepared single-club Docker production setup, follow [`../../deploy/README.md`](../../deploy/README.md). It uses MySQL, Gunicorn, WhiteNoise, persistent media storage, strict production settings, and automatic HTTPS. The SaaS gym registry is not yet a tenant-isolated multi-gym service, and Razorpay checkout is not implemented; see the deployment limits before launch.
