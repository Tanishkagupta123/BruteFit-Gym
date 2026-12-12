# BRUTE|FIT single-club Docker VPS launch

This guide is for an Ubuntu VPS with Docker. For MilesWeb cPanel/Python
hosting, follow [MILESWEB_CPANEL.md](MILESWEB_CPANEL.md) instead; cPanel cannot
use this Docker Compose deployment as-is.

This deployment runs the React site, Django API, MySQL, persistent gallery uploads, and automatic HTTPS on one Linux VPS. It is prepared for a **single gym** launch. The current SaaS tenant registry does not isolate gym operations data or provision separate owner workspaces, so do not onboard other gyms into this deployment.

## Requirements

- Ubuntu 24.04 VPS with Docker Engine and the Docker Compose plugin
- A domain pointed to the VPS, with inbound ports 80 and 443 open
- SMTP credentials for account recovery emails
- A strong database password and Django secret key

## First launch

1. Clone the repository onto the VPS and enter the repository directory.
2. Copy `deploy/.env.production.example` to `deploy/.env.production`.
3. Set `PUBLIC_DOMAIN`, a unique random `DJANGO_SECRET_KEY` (at least 50 characters), both different database passwords (at least 16 characters each), SMTP credentials, and the matching sender address. Keep this file private; it is ignored by Git. Generate a key with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
4. Validate the configuration without printing secrets:

   ```sh
   python deploy/check_env.py
   ```

5. Create the production database container:

   ```sh
   docker compose --env-file deploy/.env.production up -d db
   ```

6. If this launch should retain the existing club data, export the local MySQL database with `mysqldump --single-transaction --hex-blob --default-character-set=utf8mb4 -u YOUR_DB_USER -p brutefit_db > brutefit_db.sql` and transfer that dump securely to the VPS. Restore it into the new production database before starting the API:

   ```sh
   docker compose --env-file deploy/.env.production exec -T db sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < brutefit_db.sql
   ```

   This dump contains member/enquiry personal data and password hashes. Keep it private and remove temporary copies after verifying the migration.

7. Start only the API (it will run database migrations) and copy any existing uploaded gallery files before opening the public site:

   ```sh
   docker compose --env-file deploy/.env.production up -d api
   docker compose --env-file deploy/.env.production cp Backend/project/media/. api:/app/media/
   ```

   Skip the copy command if no uploaded files exist. A clean database starts without test records; add the real membership plans, trainers, services, club settings, and gallery content through Gym Admin before announcing the site.

8. Start the full stack:

   ```sh
   docker compose --env-file deploy/.env.production up -d --build
   ```

   The API waits for MySQL, applies migrations, gathers Django static assets, then starts Gunicorn. Caddy requests and renews HTTPS certificates after DNS is correct.

9. Create the first Django superuser if the imported database does not already contain an active superuser:

   ```sh
   docker compose --env-file deploy/.env.production exec api python manage.py createsuperuser
   ```

10. Confirm `https://YOUR_DOMAIN/api/health/` returns `{"status":"ok"}`, then sign in at `/cage-admin` and `/saas-login`.

The same site serves frontend routes, `/api/`, Django admin at `/admin/`, and persistent gallery uploads at `/media/`. MySQL data, uploads, and Caddy certificates use named Docker volumes.

## Production limits

- This is a single-gym launch. Super Admin tenant records are not isolated workspaces; do not use them to serve separate gyms until tenant scoping and owner provisioning are implemented.
- The website collects membership and service enquiries. Razorpay credentials alone do not enable checkout; online payment processing is not implemented. Keep the Razorpay variables empty and record receipts through Gym Admin until checkout is added.
- Store off-server backups for both the MySQL volume and uploaded media. Example database dump:

  ```sh
  docker compose --env-file deploy/.env.production exec -T db sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction "$MYSQL_DATABASE"' > brutefit-db-backup.sql
  ```

- Back up the `media_data` volume using the VPS provider's volume backup or snapshot feature.

## Updates

Pull approved code, then rebuild and restart:

```sh
docker compose --env-file deploy/.env.production up -d --build
docker compose --env-file deploy/.env.production ps
```

Do not run `docker compose down -v` on a live installation; `-v` deletes database and media volumes.
