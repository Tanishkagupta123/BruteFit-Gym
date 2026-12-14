import ipaddress
import json
import re
import sys
import urllib.request

BOT_PATTERN = re.compile(
    r'(bot|crawler|spider|scrapy|curl|wget|python-requests|httpclient|headless|lighthouse|postman|jsdom|undici|\bnode\b)',
    re.IGNORECASE,
)

_CITY_CACHE = {}


def _normalize_ip(raw_ip):
    ip = (raw_ip or '').strip()
    if not ip:
        return ''
    if ip.startswith('[') and ']' in ip:
        ip = ip[1:ip.index(']')]
    elif ip.count(':') == 1 and '.' in ip:
        ip = ip.split(':', 1)[0]
    return ip.strip()


def resolve_ip_city(ip_address, request=None):
    if request is not None:
        cdn_city = (
            request.META.get('HTTP_CF_IPCITY')
            or request.META.get('HTTP_X_VERCEL_IP_CITY')
            or ''
        ).strip()
        if cdn_city:
            return cdn_city[:80]

    ip = _normalize_ip(ip_address)
    if not ip:
        return 'Unknown'

    is_local = False
    try:
        parsed = ipaddress.ip_address(ip)
        is_local = parsed.is_loopback or parsed.is_private or parsed.is_reserved or parsed.is_link_local
    except ValueError:
        return 'Unknown'

    if is_local and ('test' in sys.argv or (request is not None and request.META.get('SERVER_NAME') == 'testserver')):
        return 'Localhost'

    cache_key = '__local__' if is_local else ip
    if cache_key in _CITY_CACHE:
        return _CITY_CACHE[cache_key]

    city_label = ''
    providers = (
        ('http://ip-api.com/json/?fields=status,city,regionName', 'https://ipinfo.io/json', 'https://ipwho.is/')
        if is_local
        else (f'http://ip-api.com/json/{ip}?fields=status,city,regionName', f'https://ipinfo.io/{ip}/json', f'https://ipwho.is/{ip}')
    )
    for url in providers:
        try:
            req = urllib.request.Request(
                url,
                headers={'User-Agent': 'BruteFitAnalytics/1.0'},
            )
            with urllib.request.urlopen(req, timeout=2.0) as resp:
                payload = json.loads(resp.read().decode('utf-8'))
                ok = payload.get('success') is True or payload.get('status') == 'success' or bool(payload.get('city'))
                if ok and payload.get('city'):
                    city = str(payload['city']).strip()
                    region = str(payload.get('region') or payload.get('regionName') or '').strip()
                    city_label = f'{city}, {region}' if region and region != city else city
                    break
        except Exception:
            continue

    if not city_label:
        return 'Localhost' if is_local else 'Unknown'

    if len(_CITY_CACHE) >= 500:
        _CITY_CACHE.clear()
    _CITY_CACHE[cache_key] = city_label[:80]
    return _CITY_CACHE[cache_key]


def get_client_ip(request):
    candidates = []
    for header in ('HTTP_CF_CONNECTING_IP', 'HTTP_TRUE_CLIENT_IP', 'HTTP_X_REAL_IP'):
        val = _normalize_ip(request.META.get(header, ''))
        if val:
            candidates.append(val)

    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    if forwarded:
        for part in forwarded.split(','):
            val = _normalize_ip(part)
            if val:
                candidates.append(val)

    remote = _normalize_ip(request.META.get('REMOTE_ADDR', ''))
    if remote:
        candidates.append(remote)

    for candidate in candidates:
        try:
            parsed = ipaddress.ip_address(candidate)
            if not (parsed.is_private or parsed.is_loopback or parsed.is_reserved or parsed.is_link_local):
                return candidate
        except ValueError:
            continue

    return candidates[0] if candidates else None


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
