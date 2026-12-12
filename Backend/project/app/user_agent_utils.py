import ipaddress
import json
import re
import urllib.request

BOT_PATTERN = re.compile(
    r'(bot|crawler|spider|scrapy|curl|wget|python-requests|httpclient|headless|lighthouse|postman|jsdom|undici|\bnode\b)',
    re.IGNORECASE,
)

_CITY_CACHE = {}


def resolve_ip_city(ip_address):
    ip = (ip_address or '').strip()
    if not ip:
        return 'Unknown'
    try:
        parsed = ipaddress.ip_address(ip)
        if parsed.is_loopback:
            return 'Localhost'
        if parsed.is_private or parsed.is_reserved or parsed.is_link_local:
            return 'Local Network'
    except ValueError:
        return 'Unknown'

    if ip in _CITY_CACHE:
        return _CITY_CACHE[ip]

    city_label = 'Unknown'
    try:
        req = urllib.request.Request(
            f'http://ip-api.com/json/{ip}?fields=status,city,regionName',
            headers={'User-Agent': 'BruteFitAnalytics/1.0'},
        )
        with urllib.request.urlopen(req, timeout=1.5) as resp:
            payload = json.loads(resp.read().decode('utf-8'))
            if payload.get('status') == 'success' and payload.get('city'):
                city = payload['city'].strip()
                region = (payload.get('regionName') or '').strip()
                city_label = f'{city}, {region}' if region and region != city else city
    except Exception:
        city_label = 'Unknown'

    if len(_CITY_CACHE) >= 500:
        _CITY_CACHE.clear()
    _CITY_CACHE[ip] = city_label[:80]
    return _CITY_CACHE[ip]


def get_client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR') or None


def parse_user_agent(ua_string, client_model='', client_platform='', client_device_type=''):
    ua = (ua_string or '').strip()
    ua_lower = ua.lower()

    is_bot = not ua or bool(BOT_PATTERN.search(ua))

    # Device type detection
    if client_device_type in ('Mobile', 'Tablet', 'Desktop'):
        device_type = client_device_type
    elif is_bot:
        device_type = 'Bot'
    elif 'ipad' in ua_lower or 'tablet' in ua_lower or ('android' in ua_lower and 'mobile' not in ua_lower):
        device_type = 'Tablet'
    elif any(token in ua_lower for token in ('mobile', 'iphone', 'ipod', 'android')):
        device_type = 'Mobile'
    else:
        device_type = 'Desktop'

    # OS detection
    if client_platform:
        os_name = client_platform[:40]
    elif 'iphone' in ua_lower or 'ipad' in ua_lower or 'ipod' in ua_lower:
        os_name = 'iOS'
    elif 'android' in ua_lower:
        os_name = 'Android'
    elif 'windows' in ua_lower:
        os_name = 'Windows'
    elif 'mac os' in ua_lower or 'macintosh' in ua_lower:
        os_name = 'macOS'
    elif 'linux' in ua_lower:
        os_name = 'Linux'
    else:
        os_name = 'Bot' if is_bot else 'Other'

    # Browser detection
    if is_bot:
        browser_name = 'Bot / Script'
    elif 'edg/' in ua_lower or 'edge/' in ua_lower:
        browser_name = 'Edge'
    elif 'opr/' in ua_lower or 'opera' in ua_lower:
        browser_name = 'Opera'
    elif 'firefox/' in ua_lower:
        browser_name = 'Firefox'
    elif 'chrome/' in ua_lower or 'crios/' in ua_lower:
        browser_name = 'Chrome'
    elif 'safari/' in ua_lower:
        browser_name = 'Safari'
    else:
        browser_name = 'Other'

    # Device model resolution (Android User-Agent / Client Hints / Apple family)
    device_model = (client_model or '').strip()[:80]
    if not device_model:
        if 'iphone' in ua_lower:
            device_model = 'iPhone'
        elif 'ipad' in ua_lower:
            device_model = 'iPad'
        elif 'android' in ua_lower:
            match = re.search(r'Android\s[\d.]+;\s*([^;)]+?)(?:\s+Build/|;|\))', ua)
            if match:
                candidate = match.group(1).strip()
                device_model = candidate if candidate and candidate != 'K' else 'Android Device'
            else:
                device_model = 'Android Device'
        elif os_name == 'macOS':
            device_model = 'Mac'
        elif os_name == 'Windows':
            device_model = 'Windows PC'
        else:
            device_model = device_type

    summary = f'{device_type} • {os_name} {browser_name}'
    if device_model and device_model not in (device_type, f'{os_name} PC'):
        summary = f'{device_type} • {device_model} ({browser_name})'

    return {
        'device_type': device_type,
        'os_name': os_name,
        'browser_name': browser_name,
        'device_model': device_model,
        'is_bot': is_bot,
        'device_summary': summary[:120],
    }
