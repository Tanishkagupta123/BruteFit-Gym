"""Validate the private production env file without printing secret values."""

from pathlib import Path
import sys


def load_env(path):
    values = {}
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, value = line.split('=', 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def validate(values):
    required = (
        'PUBLIC_DOMAIN', 'DJANGO_SECRET_KEY', 'DJANGO_DEBUG', 'DB_NAME', 'DB_USER',
        'DB_PASSWORD', 'MYSQL_ROOT_PASSWORD', 'EMAIL_BACKEND', 'EMAIL_HOST',
        'EMAIL_HOST_USER', 'EMAIL_HOST_PASSWORD', 'DEFAULT_FROM_EMAIL',
    )
    missing = [key for key in required if not values.get(key)]
    if missing:
        raise ValueError(f'Missing required settings: {", ".join(missing)}')

    domain = values['PUBLIC_DOMAIN'].lower()
    if '.' not in domain or '://' in domain or '/' in domain or domain.endswith(('.example', '.example.com')) or domain in ('example.com', 'www.example.com'):
        raise ValueError('PUBLIC_DOMAIN must be a real hostname without a scheme or path.')
    if values['DJANGO_DEBUG'].lower() != 'false':
        raise ValueError('DJANGO_DEBUG must be false.')
    if values.get('SECURE_SSL_REDIRECT', 'true').lower() != 'true' or int(values.get('SECURE_HSTS_SECONDS', '31536000')) < 31536000:
        raise ValueError('Enable HTTPS redirects and at least one year of HSTS.')
    if values['DB_USER'].lower() == 'root':
        raise ValueError('DB_USER must be a dedicated application account, not root.')
    if len(values['DJANGO_SECRET_KEY']) < 50 or 'replace-' in values['DJANGO_SECRET_KEY'].lower():
        raise ValueError('Set a fresh random DJANGO_SECRET_KEY with at least 50 characters.')
    for key in ('DB_PASSWORD', 'MYSQL_ROOT_PASSWORD'):
        if len(values[key]) < 16 or 'replace-' in values[key].lower():
            raise ValueError(f'{key} must be replaced with a unique password of at least 16 characters.')
    if values['DB_PASSWORD'] == values['MYSQL_ROOT_PASSWORD']:
        raise ValueError('DB_PASSWORD and MYSQL_ROOT_PASSWORD must be different.')
    if values['EMAIL_BACKEND'] != 'django.core.mail.backends.smtp.EmailBackend':
        raise ValueError('EMAIL_BACKEND must use SMTP in production.')
    if values.get('EMAIL_USE_TLS', 'true').lower() != 'true':
        raise ValueError('EMAIL_USE_TLS must be true for authenticated SMTP.')
    for key in ('EMAIL_HOST', 'EMAIL_HOST_USER', 'EMAIL_HOST_PASSWORD', 'DEFAULT_FROM_EMAIL'):
        if 'replace-' in values[key].lower() or '.example' in values[key].lower():
            raise ValueError(f'{key} still contains a sample value.')
    if '@' not in values['DEFAULT_FROM_EMAIL']:
        raise ValueError('DEFAULT_FROM_EMAIL must be a valid sender address.')


if __name__ == '__main__':
    env_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('deploy/.env.production')
    if not env_path.is_file():
        raise SystemExit('Production env file is missing; copy deploy/.env.production.example first.')
    try:
        validate(load_env(env_path))
    except ValueError as error:
        raise SystemExit(f'Production env check failed: {error}') from None
    print('Production env check passed. Secret values were not printed.')
