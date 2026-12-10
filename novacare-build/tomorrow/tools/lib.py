"""Shared helpers for building tomorrow's Shopify payloads (NovaCare US -> Nova clone).

All crawled inputs are untrusted DATA: they are only parsed (json / html.parser / lxml), never executed.
Run every tool with `python3 -I <tool>.py`.
"""
import json
import os
import re
import sys
import collections
from urllib.parse import unquote

SCRATCH = '/tmp/claude-0/s/025389632190/scratchpad'
SRC = SCRATCH + '/src'
BUILD_DOCS = '/home/user/test/novacare-build/docs'
OUT = '/home/user/test/novacare-build/tomorrow'

NOVA_CDN = 'https://cdn.shopify.com/s/files/1/0868/9988/4268/files/'
LIVE_STORE_FILES = '/s/files/1/0791/6873/3417/'
MAIN_LIVE_HANDLE = 'novacare-one-button-anti-choking-device'
MAIN_NOVA_HANDLE = 'novacare-anti-choking-device'
API_VERSION = '2025-07'
SHAPES_NOTE = ('Input shapes written from knowledge of the Admin GraphQL API ' + API_VERSION +
               '; NOT verified against shopify.dev today (host blocked in this session) -> "unverified". '
               'Run each mutation once on a single record first and check userErrors before looping.')

# Live paths that change on Nova (applied to every relative/absolute internal link in content)
PATH_REWRITES = [
    (re.compile(r'^/products/' + MAIN_LIVE_HANDLE + r'(?=$|[/?#])'), '/products/' + MAIN_NOVA_HANDLE),
    (re.compile(r'^/collections/([^/?#]+)/products/' + MAIN_LIVE_HANDLE + r'(?=$|[/?#])'),
     r'/collections/\1/products/' + MAIN_NOVA_HANDLE),
    (re.compile(r'^/apps/track-my-order(?=$|[/?#])'), '/pages/track-order'),
]


def load_json(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    # validate round-trip
    with open(path, encoding='utf-8') as fh:
        json.load(fh)


class Maps:
    def __init__(self):
        self.image_map = load_json(BUILD_DOCS + '/image_map.json')             # live filename -> nova filename
        files = load_json(SCRATCH + '/opt/nova_files.json')                     # [{filename,id,url,...}]
        self.nova_file_by_name = {f['filename']: f for f in files}
        vids = load_json(BUILD_DOCS + '/nova_videos.json')
        self.video_by_live_id = {v['video_id']: v for v in vids}
        # case-insensitive helper
        self.image_map_ci = {}
        for k, v in self.image_map.items():
            self.image_map_ci.setdefault(k.lower(), v)

    def nova_image(self, live_filename):
        """live filename (as after /files/ or /articles/) -> (nova_filename, nova_url, nova_file_id) or None"""
        name = unquote(live_filename)
        cands = [name]
        # Shopify legacy size suffixes, e.g. foo_600x.png, foo_600x600_crop_center.png, foo@2x.png
        m = re.match(r'^(.*?)(_(?:\d+x\d*|\d*x\d+|pico|icon|thumb|small|compact|medium|large|grande|original|master)'
                     r'(?:_crop_(?:center|top|bottom|left|right))?(?:@\dx)?)(\.[A-Za-z0-9]+)$', name)
        if m:
            cands.append(m.group(1) + m.group(3))
        for c in cands:
            nv = self.image_map.get(c) or self.image_map_ci.get(c.lower())
            if nv:
                f = self.nova_file_by_name.get(nv)
                return nv, NOVA_CDN + nv, (f['id'] if f else None)
        return None


def rewrite_internal_path(path):
    """Apply Nova path changes to a site-relative path (keeps query/fragment)."""
    for rx, rep in PATH_REWRITES:
        if rx.search(path):
            return rx.sub(rep, path, count=1)
    return path


_URL_RE = re.compile(
    r'''(?P<url>(?:(?:https?:)?//(?:www\.)?novacareus\.com|(?:https?:)?//cdn\.shopify\.com)[^\s"'<>()\\]*'''
    r'''|(?<![\w/.\-])/cdn/shop/[^\s"'<>()\\]*)''', re.I)
_ESCAPED_URL_RE = re.compile(r'https?:\\/\\/(?:www\.)?novacareus\.com', re.I)
_HREF_REL_RE = re.compile(r'''(?P<pre>\b(?:href|action|data-link|data-url)\s*=\s*)(?P<q>["'])(?P<path>/(?!/)[^"']*)(?P=q)''', re.I)
_DOMAIN_TEXT_RE = re.compile(r'(?<![@\w.\-])((?:www\.)?)novacareus\.com', re.I)


class Remapper:
    """Rewrites media URLs to Nova CDN, internal links to relative Nova paths, and domain text."""

    def __init__(self, maps):
        self.maps = maps

    def _split(self, url):
        m = re.match(r'^([^?#]*)(.*)$', url, re.S)
        return m.group(1), m.group(2)

    def _clean_query(self, q):
        """Drop Shopify cache-buster v=..., keep width/height/crop etc. Keeps &amp; style of the source."""
        if not q or not q.startswith('?'):
            return q
        frag = ''
        if '#' in q:
            q, frag = q.split('#', 1)
            frag = '#' + frag
        sep = '&amp;' if '&amp;' in q else '&'
        parts = [p for p in q[1:].split(sep) if p and not p.lower().startswith('v=')]
        return ('?' + sep.join(parts) if parts else '') + frag

    def _video_source(self, live_id, fname):
        v = self.maps.video_by_live_id.get(live_id)
        if not v:
            return None
        fmt = 'm3u8' if fname.lower().endswith('.m3u8') else 'mp4'
        hm = re.search(r'(\d{3,4})p', fname)
        want_h = int(hm.group(1)) if hm else None
        srcs = [s for s in v.get('sources', []) if s.get('format') == fmt]
        if not srcs:
            return None
        if want_h is None:
            return srcs[0]['url']
        best = min(srcs, key=lambda s: abs((s.get('height') or 0) - want_h))
        return best['url']

    def map_url(self, url, rep):
        """Return replacement for one absolute/scheme-relative/relative-cdn URL; record in report."""
        base, tail = self._split(url)
        low = base.lower()
        # --- live store files on cdn.shopify.com or novacareus.com/cdn/shop/... ---
        m = re.match(r'^(?:(?:https?:)?//cdn\.shopify\.com)?' + re.escape(LIVE_STORE_FILES) + r'(.+)$', base, re.I) \
            or re.match(r'^(?:(?:https?:)?//(?:www\.)?novacareus\.com)?/cdn/shop/(?!t/|videos/)(.+)$', base, re.I)
        if m and (low.startswith('//cdn.shopify.com') or low.startswith('http') or low.startswith('//novacareus')
                  or low.startswith('//www.novacareus') or low.startswith('/cdn/shop/')):
            rest = m.group(1)
            fname = rest.rsplit('/', 1)[-1]
            if rest.startswith('files/preview_images/'):
                vid = fname.split('.')[0]
                v = self.maps.video_by_live_id.get(vid)
                if v and v.get('preview_url'):
                    rep['videos'] += 1
                    return v['preview_url']
                rep['unmapped'].append(url)
                return url
            hit = self.maps.nova_image(fname)
            if hit:
                rep['images'] += 1
                rep['image_files'].append({'live': fname, 'nova': hit[0], 'nova_file_id': hit[2]})
                return hit[1] + self._clean_query(tail)
            rep['unmapped'].append(url)
            return url
        # --- videos ---
        m = re.match(r'^(?:(?:https?:)?//cdn\.shopify\.com|(?:(?:https?:)?//(?:www\.)?novacareus\.com)?/cdn/shop)'
                     r'/videos/c/vp/([0-9a-f]{32})/([^/]+)$', base, re.I)
        if m:
            s = self._video_source(m.group(1), m.group(2))
            if s:
                rep['videos'] += 1
                return s
            rep['unmapped'].append(url)
            return url
        m = re.match(r'^(?:(?:https?:)?//cdn\.shopify\.com|(?:(?:https?:)?//(?:www\.)?novacareus\.com)?/cdn/shop)'
                     r'/videos/c/o/v/([0-9a-f]{32})\.[A-Za-z0-9]+$', base, re.I)
        if m:
            v = self.maps.video_by_live_id.get(m.group(1))
            if v and v.get('original_url'):
                rep['videos'] += 1
                return v['original_url']
            rep['unmapped'].append(url)
            return url
        if re.match(r'^(?:(?:https?:)?//cdn\.shopify\.com|(?:(?:https?:)?//(?:www\.)?novacareus\.com)?/cdn/shop)'
                    r'/videos/c/o/v/', base, re.I):
            rep['unmapped'].append(url)
            return url
        # --- theme assets of the live theme (cannot be mapped; Shrine theme code) ---
        if re.match(r'^(?:(?:https?:)?//(?:www\.)?novacareus\.com)?/cdn/shop/t/', base, re.I):
            rep['unmapped'].append(url)
            return url
        # --- other cdn.shopify.com assets (shopifycloud, extensions, other shops) -> keep ---
        if re.match(r'^(?:https?:)?//cdn\.shopify\.com', base, re.I):
            rep['kept_cdn'].append(url)
            return url
        # --- links to the live domain -> relative ---
        m = re.match(r'^(?:https?:)?//(?:www\.)?novacareus\.com(.*)$', base, re.I)
        if m:
            path = m.group(1) or '/'
            new = rewrite_internal_path(path + tail)
            rep['links_made_relative'] += 1
            if new != path + tail:
                rep['links_rewritten'].append([url, new])
            rep['internal_targets'].append(new)
            return new
        return url

    def remap_html(self, html):
        rep = {'images': 0, 'videos': 0, 'links_made_relative': 0, 'links_rewritten': [], 'unmapped': [],
               'kept_cdn': [], 'image_files': [], 'internal_targets': [], 'domain_text_replaced': 0,
               'escaped_urls': 0}
        if not html:
            return html, rep
        if _ESCAPED_URL_RE.search(html):
            rep['escaped_urls'] = len(_ESCAPED_URL_RE.findall(html))
            html = _ESCAPED_URL_RE.sub('', html)  # JSON-escaped absolute links -> site-relative (\/path)
        html = _URL_RE.sub(lambda m: self.map_url(m.group('url'), rep), html)

        def _rel(m):
            path = m.group('path')
            new = rewrite_internal_path(path)
            if new != path:
                rep['links_rewritten'].append([path, new])
            rep['internal_targets'].append(new)
            return m.group('pre') + m.group('q') + new + m.group('q')
        html = _HREF_REL_RE.sub(_rel, html)

        def _dom(m):
            rep['domain_text_replaced'] += 1
            return m.group(1) + 'novahcare.us'
        html = _DOMAIN_TEXT_RE.sub(_dom, html)
        return html, rep


def merge_reports(reps):
    out = collections.Counter()
    lists = collections.defaultdict(list)
    for r in reps:
        for k, v in r.items():
            if isinstance(v, int):
                out[k] += v
            else:
                lists[k].extend(v)
    return out, lists


def norm_ws(s):
    return re.sub(r'\s+', ' ', s or '').strip()


THEME_TITLE_SUFFIX = re.compile(r'\s*[–\-]\s*NovaCare\s*$')


def seo_title_from_title_tag(t):
    """<title> = page_title + ' – NovaCare' unless page_title already contains the shop name (Dawn-style)."""
    t = norm_ws(t)
    return THEME_TITLE_SUFFIX.sub('', t)


def text_of_html(html):
    from bs4 import BeautifulSoup
    return norm_ws(BeautifulSoup(html or '', 'lxml').get_text(''))


def text_of_html_spaced(html):
    from bs4 import BeautifulSoup
    return norm_ws(BeautifulSoup(html or '', 'lxml').get_text(' '))
