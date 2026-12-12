# MilesWeb cPanel / Python deployment

This guide deploys the React site as static files on the main domain and Django
as a Passenger Python app on an `api` subdomain. It does not use Docker. Keep
the XAMPP server and a private database backup until the live import is checked.

## Before starting

- In cPanel, confirm **Setup Python App** offers Python 3.10 or newer. This
  project uses Django 5.2 or newer. If that version is not offered, ask MilesWeb
  to enable a compatible Python version before uploading the app.
- Confirm SSH access and cPanel's Python application selector are enabled.
- Add the main domain and an `api` subdomain, both with HTTPS enabled.
- Get the exact MySQL host, database name, database user, and port from cPanel.
  cPanel often prefixes database and user names with the account username.

MilesWeb documents Django setup through **Setup Python App** and Passenger.
The Python app form provides an application root, startup file, entry point,
Python version, and environment variables.

## 1. Create the production database

In cPanel's **MySQL Database Wizard**, create a database and a dedicated user,
then grant that user the permissions needed by Django. Use the complete,
possibly prefixed database and user names in the environment variables below.

From XAMPP, export the database as a UTF-8 SQL dump. For example, from the
XAMPP shell (replace the database/user if yours differ):

```sh
mysqldump --single-transaction --hex-blob --default-character-set=utf8mb4 \
  -u root -p brutefit_db > brutefit_db.sql
```

Import the dump into the newly created cPanel database using phpMyAdmin or the
host's supported MySQL import method. MariaDB-to-MySQL imports are not guaranteed
to be identical across server versions: retain the original dump, verify the
tables and row counts, and check the app before switching the public site.

The dump contains member and enquiry personal data and password hashes. Transfer
it privately, do not commit or email it, and remove temporary copies after the
import is verified. Also copy existing uploaded images from
`Backend/project/media/` into the site's `public_html/media/` directory.

## 2. Create the Django Passenger app

1. In **Setup Python App**, create an app for `api.example.com` using Python
   3.10 or newer. Set its application root to a private folder such as
   `brutefit-api` (outside `public_html`).
2. Upload the contents of `Backend/project/` into that application root. Do
   not upload a local `.env`, virtual environment, or local database dump.
3. Set the startup file to `passenger_wsgi.py` and entry point to `application`.
4. Activate the virtual environment using the command cPanel shows for the app,
   then install dependencies:

   ```sh
   pip install -r requirements.txt
   ```

5. Add the environment variables in the Python App settings. Example values
   (replace every example with the real cPanel details):

   ```text
   DJANGO_DEBUG=false
   DJANGO_SECRET_KEY=<random secret with at least 50 characters>
   DJANGO_ALLOWED_HOSTS=api.example.com
   DB_NAME=<prefixed cPanel database name>
   DB_USER=<prefixed cPanel database user>
   DB_PASSWORD=<database password>
   DB_HOST=<database host supplied by MilesWeb>
   DB_PORT=3306
   FRONTEND_URL=https://example.com
   CORS_ALLOWED_ORIGINS=https://example.com,https://www.example.com
   CSRF_TRUSTED_ORIGINS=https://example.com,https://www.example.com,https://api.example.com
   SECURE_SSL_REDIRECT=true
   SECURE_HSTS_SECONDS=31536000
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=<MilesWeb SMTP host>
   EMAIL_PORT=587
   EMAIL_USE_TLS=true
   EMAIL_HOST_USER=<mailbox username>
   EMAIL_HOST_PASSWORD=<mailbox password>
   DEFAULT_FROM_EMAIL=<verified sender address>
   MEDIA_ROOT=/home/<cpanel-user>/public_html/media
   MEDIA_URL=https://example.com/media/
   ```

   The `MEDIA_ROOT` directory must exist and be writable by the cPanel account.
   The `MEDIA_URL` must use the real HTTPS website URL and end in `/`.

6. With the production environment active, run migrations and static collection
   from the application root:

   ```sh
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```

   If restoring the exported database, import it before running migrations.
   Make a backup of the target cPanel database before import or migration.

7. Restart the app in **Setup Python App**. Verify
   `https://api.example.com/api/health/` and `https://api.example.com/admin/`.

## 3. Build and upload the React site

In `Frontend/.env.production`, set the API base URL before building:

```text
VITE_API_BASE_URL=https://api.example.com/api
```

Then build and upload the *contents* of `Frontend/dist/` to `public_html/`:

```sh
npm ci
npm run build
```

Copy `deploy/milesweb-cpanel/public_html.htaccess.example` to
`public_html/.htaccess`. This lets React Router serve direct links while
existing static files and `/media/` uploads are served normally.

## 4. Verify before switching traffic

- Open the public site, refresh a nested route, and check browser console/network.
- Test admin login, enquiry submission, enquiry alerts, gallery upload, and the
  uploaded image URL.
- Confirm the live database contains the expected members, enquiries, plans,
  settings, and migration records. Compare counts with the private source dump.
- Test password reset email and HTTPS on both domains.
- Keep the XAMPP database and source files unchanged until the live checks pass.

For the first import, schedule the site maintenance window and stop new writes
to local XAMPP before making the final export, so the production dump is current.
