#!/usr/bin/env python3
"""Collect local brand icons for the explicitly approved ecosystem catalogue.

Uses official page-declared icons or existing local images. This is a bounded
asset collector, not a website scraper or a runtime icon proxy.
"""
import argparse
import concurrent.futures
import hashlib
import io
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'static/img/ecosystem'
RECEIPT = ROOT / 'docs/evidence/ecosystem-2026-12-03/logo-receipts.json'
MAPPING = ROOT / 'data/ecosystem_logos.json'


class Images(HTMLParser):
    def __init__(self):
        super().__init__()
        self.icons = []
        self.brand_images = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'link' and 'icon' in a.get('rel', '').lower() and a.get('href'):
            rel = a.get('rel', '').lower()
            score = 20 if 'apple-touch' in rel else 10
            if 'svg' in a.get('type', '') or a['href'].split('?')[0].endswith('.svg'):
                score += 30
            sizes = re.findall(r'\d+', a.get('sizes', ''))
            score += min(int(sizes[0]), 256) / 16 if sizes else 0
            self.icons.append((score, a['href']))
        if tag == 'img' and a.get('src'):
            label = ' '.join([a.get('alt', ''), a.get('class', ''), a.get('id', '')]).lower()
            if any(s in label for s in ['logo', 'brand']):
                self.brand_images.append(a['src'])


def fetch(url, limit=2500000):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (bch.info local editorial asset review)'})
    with urllib.request.urlopen(req, timeout=18) as response:
        body = response.read(limit + 1)
        if len(body) > limit:
            raise ValueError('asset/page exceeds bounded size')
        return body, response.url, response.headers.get_content_type()


def image_info(body):
    trimmed = body.lstrip()
    if trimmed.startswith(b'<') and b'<svg' in trimmed[:1000]:
        if any(s in trimmed.lower() for s in [b'<!doctype', b'<!entity', b'<script', b'<foreignobject', b'@import']):
            raise ValueError('unsafe SVG construct')
        el = ET.fromstring(body)
        if el.tag.split('}')[-1] != 'svg':
            raise ValueError('not SVG')
        for node in el.iter():
            if node.tag.split('}')[-1].lower() == 'style' and re.search(r'url\(\s*[\"\']?(?:https?:|//|javascript:)', node.text or '', re.I):
                raise ValueError('external SVG stylesheet URL')
            for key, value in node.attrib.items():
                local = key.split('}')[-1].lower()
                if local.startswith('on') or (local in ['href', 'src'] and not value.startswith(('#', 'data:image/'))):
                    raise ValueError('external or executable SVG attribute')
                if re.search(r'url\(\s*[\"\']?(?:https?:|//|javascript:)', value, re.I):
                    raise ValueError('external SVG URL')
        dims = el.attrib.get('viewBox') or (el.attrib.get('width', '') + ' ' + el.attrib.get('height', ''))
        if not re.search(r'[1-9]', dims):
            raise ValueError('SVG missing nonempty dimensions/viewBox')
        return '.svg', {'svg_dimensions': dims}
    if body.startswith(b'\x89PNG\r\n\x1a\n'):
        import struct
        w, h = struct.unpack('>II', body[16:24])
        if not w or not h:
            raise ValueError('empty PNG')
        return '.png', {'width': w, 'height': h}
    if body.startswith(b'\x00\x00\x01\x00'):
        return '.ico', {'width': body[6] or 256, 'height': body[7] or 256}
    if body[:3] == b'\xff\xd8\xff':
        return '.jpg', {'raster_type': 'JPEG'}
    if body.startswith((b'GIF87a', b'GIF89a')):
        import struct
        w, h = struct.unpack('<HH', body[6:10])
        return '.gif', {'width': w, 'height': h}
    if body.startswith(b'RIFF') and body[8:12] == b'WEBP':
        return '.webp', {'raster_type': 'WebP'}
    raise ValueError('response is not a recognized image')


def shrink(body):
    """A logo is shown at 28 to 48 pixels: a picture that is not an SVG is saved
    as a PNG of at most 96 pixels with a reduced palette, like the ones in
    static/img/wallets. Needs Pillow."""
    from PIL import Image
    image = Image.open(io.BytesIO(body)).convert('RGBA')
    image.thumbnail((96, 96), Image.LANCZOS)
    out = io.BytesIO()
    image.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(out, 'PNG', optimize=True)
    return out.getvalue(), {'width': image.width, 'height': image.height}


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def snapshots(research):
    result = {}
    path = research / 'verification-2026-12-03/verification-results.json'
    if path.exists():
        d = json.loads(path.read_text())
        for row in d['results']:
            for capture in row.get('content_captures', []):
                local = path.parent / capture.get('snapshot_file', '')
                if local.is_file() and capture.get('status') == 200:
                    result[capture['url'].rstrip('/')] = local
    return result


LOCAL = {
    'electron cash': '/img/wallets/electron-cash.svg', 'paytaca': '/img/wallets/paytaca.png',
    'selene wallet': '/img/wallets/selene.svg', 'bitcoin.com wallet': '/img/wallets/bitcoin-com.svg',
    'bitpay': '/img/wallets/bitpay.png', 'edge': '/img/wallets/edge.png',
    'stack wallet': '/img/wallets/stack-wallet.png', 'coin wallet': '/img/wallets/coin-wallet.svg',
    'cake wallet': '/img/wallets/cake-wallet.png', 'gem wallet': '/img/wallets/gem-wallet.svg',
    'cashonize': '/img/wallets/cashonize.png', 'keepkey': '/img/wallets/keepkey.png',
    'ledger': '/img/wallets/ledger.png', 'satochip': '/img/wallets/satochip.png',
    'trezor': '/img/wallets/trezor.png', 'bitcoin.com paper wallets': '/img/wallets/bitcoin-com-paper.png',
    'cashaddress.org': '/img/wallets/cashaddress-org.svg',
    'coinbase': '/img/exchanges/coinbase.svg', 'kraken': '/img/exchanges/kraken.svg',
    'paytaca cli': '/img/wallets/paytaca.png', 'paytaca pos': '/img/wallets/paytaca.png',
    'paytaca map': '/img/wallets/paytaca.png', 'paytaca payment hub': '/img/wallets/paytaca.png',
    'paytaca paper wallet': '/img/wallets/paytaca.png', 'bcmr paytaca': '/img/wallets/paytaca.png',
    'selene explorer': '/img/wallets/selene.svg', 'bch ninja / selene explorer': '/img/wallets/selene.svg',
}


def collect(entry, saved, snap):
    key = entry.get('logo_key') or entry['id']
    name = entry['name']
    url = entry.get('url') or entry.get('canonical_url')
    base = {'logo_key': key, 'name': name, 'project_url': url}
    local = LOCAL.get(name.lower())
    if local:
        image_info((ROOT / 'static' / local.lstrip('/')).read_bytes())
        return dict(base, path=local, method='existing repository brand asset', source=local, parent_brand_reuse=name.lower().startswith(('paytaca ', 'bcmr paytaca')))
    old = saved.get(name)
    if old and old.get('path') and (ROOT / 'static' / old['path'].lstrip('/')).is_file():
        return dict(old, logo_key=key)
    errors = []
    candidates = []
    if not url:
        return dict(base, error='missing source URL')
    split = urllib.parse.urlsplit(url)
    if split.hostname == 'github.com':
        owner = split.path.strip('/').split('/')[0]
        candidates.append(('official GitHub project-owner avatar', f'https://github.com/{owner}.png?size=128'))
    else:
        try:
            snapshot = snap.get(url.rstrip('/'))
            if snapshot:
                html, final = snapshot.read_bytes(), url
            else:
                html, final, _ = fetch(url)
            parser = Images()
            parser.feed(html.decode('utf-8', errors='replace'))
            for _, href in sorted(parser.icons, reverse=True):
                candidates.append(('official page-declared icon', urllib.parse.urljoin(final, href)))
            for href in parser.brand_images[:3]:
                candidates.append(('official page brand image', urllib.parse.urljoin(final, href)))
        except Exception as exc:
            errors.append(str(exc))
        candidates.append(('official origin favicon', urllib.parse.urlunsplit((split.scheme, split.netloc, '/favicon.ico', '', ''))))
    used = set()
    for method, source in candidates[:10]:
        if source in used or not source.startswith('https://'):
            continue
        used.add(source)
        try:
            body, final, mime = fetch(source)
            ext, info = image_info(body)
            source_sha256 = hashlib.sha256(body).hexdigest()
            if ext != '.svg':
                body, info = shrink(body)
                ext = '.png'
            dest = DEST / (slug(name) + ext)
            dest.write_bytes(body)
            return dict(base, path='/img/ecosystem/' + dest.name, method=method, source=source, final_source=final, mime=mime, sha256=source_sha256, bytes=len(body), **info)
        except Exception as exc:
            errors.append(f'{source}: {exc}')
    return dict(base, error='no validated logo asset', attempts=errors)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('manifest')
    args = parser.parse_args()
    data = json.loads(Path(args.manifest).read_text())
    entries = data if isinstance(data, list) else data.get('entries', data.get('records', []))
    if not entries:
        raise ValueError('manifest contains no entries/records')
    DEST.mkdir(parents=True, exist_ok=True)
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    saved = {}
    if RECEIPT.exists():
        saved = {e['name']: e for e in json.loads(RECEIPT.read_text()).get('entries', [])}
    snap = snapshots(Path(args.manifest).resolve().parent)
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        results = list(pool.map(lambda e: collect(e, saved, snap), entries))
    mapping = {e['logo_key']: e['path'] for e in results if e.get('path')}
    MAPPING.write_text(json.dumps(mapping, indent=2) + '\n')
    RECEIPT.write_text(json.dumps({'source_manifest': str(Path(args.manifest).resolve()), 'total': len(results), 'covered': len(mapping), 'entries': results}, indent=2) + '\n')
    print(json.dumps({'total': len(results), 'covered': len(mapping), 'missing': [e['name'] for e in results if not e.get('path')]}))


if __name__ == '__main__':
    main()
