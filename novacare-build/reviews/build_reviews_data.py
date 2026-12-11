#!/usr/bin/env python3
"""Build the native review data for the NovaCare theme (no review app).

Reads the normalized review capture (one JSON file per product plus summary.json) and writes:

  assets/reviews-data-<key>.js, reviews-data-<key>-2.js, ...
      Compact review records for the <nc-reviews> widget (sections/reviews.liquid + assets/reviews.js).
      Each file calls the same tiny loader:
        window.NCReviewsData[<key>] = { meta: {...}, chunks: { 1: [...], 2: [...] } }
      Chunk 1 is small (the first featured reviews, loaded as the section nears the viewport); the
      other chunks are only loaded when the shopper sorts, filters or pages past chunk 1.

  snippets/review-summary.liquid
      A case table handle -> totals for the star badges and the section header, plus the first
      featured reviews as delimited records so the section can server-render its first cards and
      the JSON-LD. Every product is listed under its live handle and its Nova handle.

Totals (count, average, distribution) use the live numbers captured from the storefront, so badges
are right even while the review collection is partial. Media URLs stay on the original CDN unless
--nova-files is given or novacare-build/reviews/media_url_map.json maps them (see README.md).

Usage:
  python3 novacare-build/reviews/build_reviews_data.py [--src DIR] [--media DIR] [--theme DIR] [--map FILE]
                                                        [--nova-files] [--ssr N] [--first-chunk N] [--chunk-kb N]
"""
import argparse
import datetime as dt
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
# The capture JSONs are kept next to this script (capture/) so the data can be rebuilt later; the original capture,
# with the downloaded media files, was in the build's scratchpad.
CAPTURE_DIR = os.path.join(HERE, 'capture')
SCRATCH_SRC = '/tmp/claude-0/s/025389632190/scratchpad/src/apps/reviews'
DEFAULT_SRC = CAPTURE_DIR if os.path.exists(os.path.join(CAPTURE_DIR, 'summary.json')) else SCRATCH_SRC
DEFAULT_THEME = os.path.normpath(os.path.join(HERE, '..', '..', 'novacare-theme'))
DEFAULT_MAP = os.path.join(HERE, 'media_url_map.json')
NOVA_FILES_BASE = 'https://cdn.shopify.com/s/files/1/0868/9988/4268/files/'

# Extra handles a product is known by on the Nova store (live handle -> Nova handles).
HANDLE_ALIASES = {
    'novacare-one-button-anti-choking-device': ['novacare-anti-choking-device'],
    'christmas-gift-service-\U0001F381': ['christmas-gift-service'],
}

REC_SEP = '~~R~~'
FIELD_SEP = '~~F~~'

# Disclosure keys -> one-letter codes (texts live in locales/en.default.json, reviews.disclosures.*).
DISCLOSURE_CODES = {
    'VerifiedPurchaseDescription': 'p',
    'VerifiedReviewDescription': 'o',
    'ImportedReviewDescription': 'i',
    'OnSiteReviewDescription': 's',
}


def data_key(handle):
    """ASCII-safe key used in asset file names and window.NCReviewsData."""
    s = unicodedata.normalize('NFKD', handle).encode('ascii', 'ignore').decode('ascii').lower()
    s = re.sub(r'[^a-z0-9-]+', '-', s)
    s = re.sub(r'-{2,}', '-', s).strip('-')
    return s or 'product'


def rgb_to_hex(color):
    if not color:
        return ''
    m = re.match(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', color)
    if not m:
        return color if color.startswith('#') else ''
    return '#%02x%02x%02x' % tuple(int(x) for x in m.groups())


class MediaMap:
    """Optional URL rewriting. Accepted shapes of media_url_map.json:
       {"by_url": {old_url: new_url}, "by_file": {local_file_name: new_url_or_nova_file_name},
        "video": {"<reviewId>_<n>": mp4_url}}  or a flat {old_url: new_url}."""

    def __init__(self, path, nova_files=False):
        self.by_url, self.by_file, self.video = {}, {}, {}
        self.nova_files = nova_files
        self.hits = 0
        self.used = set()  # local media file names the data refers to (what to upload to Nova's Files)
        if path and os.path.exists(path):
            with open(path, encoding='utf-8') as fh:
                raw = json.load(fh)
            if any(k in raw for k in ('by_url', 'by_file', 'video')):
                self.by_url = raw.get('by_url') or {}
                self.by_file = raw.get('by_file') or {}
                self.video = raw.get('video') or {}
            else:
                self.by_url = {k: v for k, v in raw.items() if not k.startswith('_')}
            self.path = path
        else:
            self.path = None

    def _file_url(self, value):
        if not value:
            return None
        return value if '://' in value or value.startswith('//') else NOVA_FILES_BASE + value

    def url(self, url, local=None):
        if url and url in self.by_url:
            self.hits += 1
            return self.by_url[url]
        if local:
            name = os.path.basename(local)
            self.used.add(name)
            if name in self.by_file:
                self.hits += 1
                return self._file_url(self.by_file[name])
            if self.nova_files:
                # --nova-files: the capture's media folder was uploaded to the Nova store's Files as is.
                self.hits += 1
                return NOVA_FILES_BASE + name
        return url

    def video_url(self, review_id, n, stream_url):
        key = '%s_%s' % (review_id, n)
        if key in self.video:
            self.hits += 1
            return self.video[key]
        if stream_url and stream_url in self.by_url:
            self.hits += 1
            return self.by_url[stream_url]
        return stream_url


def clean_text(s):
    if not s:
        return ''
    s = s.replace('\r\n', '\n').replace('\r', '\n').replace('\u2028', '\n').replace('\u2029', '\n')
    return s.strip()


# Texts that name the live store's domain say the Nova domain instead (CONVENTIONS); the support e-mail address
# support@novacareus.com stays as it is.
OLD_DOMAIN_RE = re.compile(r'(?<![@\w.-])(?:www\.)?novacareus\.com', re.I)
NOVA_DOMAIN = 'novahcare.us'


def nova_text(s):
    return OLD_DOMAIN_RE.sub(NOVA_DOMAIN, clean_text(s))


def compact_review(r, media_map):
    """Only the fields the widget needs, with short keys (see assets/reviews.js)."""
    o = {
        'i': r['id'],
        'r': int(r['rating']),
        'a': clean_text(r.get('author')) or 'Anonymous',
        't': int(r['date_ms'] // 1000),
        'b': nova_text(r.get('body')),
    }
    if r.get('verified'):
        o['v'] = 1
    if r.get('shop_app_badge') or r.get('verified_display') == 'shop_app_badge':
        o['s'] = 1
    if r.get('item_type'):
        o['it'] = clean_text(r['item_type'])
    if r.get('reply'):
        o['rp'] = nova_text(r['reply'])
    codes, edited = '', None
    for d in r.get('disclosures') or []:
        key = d.get('key')
        if key in DISCLOSURE_CODES:
            codes += DISCLOSURE_CODES[key]
        elif key == 'EditedReviewDescription' and d.get('date'):
            edited = [int(d['date'] // 1000)]
            if (d.get('reason') or '').strip():
                edited.append(d['reason'].strip())
    if codes != 'p':
        o['d'] = codes
    if edited:
        o['e'] = edited
    media = []
    for m in r.get('media') or []:
        local = m.get('local_media') or {}
        if m.get('type') == 'video':
            # Only the clean frame: the larger Loox posters (_orig, _orig_mid) have a play icon baked
            # in, which would show around the widget's own play button.
            item = {
                't': 'v',
                's': media_map.url(m.get('thumb_url') or m.get('clean_image_url'), local.get('thumb')),
                'u': media_map.video_url(r['id'], m.get('n'), m.get('video_stream_url')),
            }
        else:
            item = {
                't': 'p',
                's': media_map.url(m.get('thumb_url'), local.get('thumb')),
                'l': media_map.url(m.get('image_url'), local.get('image')),
            }
        item['w'] = int(m.get('width') or 0) or 3
        item['h'] = int(m.get('height') or 0) or 4
        colour = rgb_to_hex(m.get('color'))
        if colour:
            item['c'] = colour
        alt = clean_text(m.get('alt') or m.get('alt_generic'))
        if alt:
            item['a'] = alt
        media.append(item)
    if media:
        o['m'] = media
    initial = (r.get('author_initial') or '').strip()
    if initial and initial != o['a'][:1].upper():
        o['n'] = initial
    return o


def js_json(value):
    s = json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    # Keep the file safe to inline or parse anywhere.
    return s.replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


def chunk_reviews(compact, first_n, chunk_bytes):
    chunks = []
    if not compact:
        return [[]]
    chunks.append(compact[:first_n])
    current, size = [], 0
    for rec in compact[first_n:]:
        rec_size = len(js_json(rec).encode('utf-8')) + 1
        if current and size + rec_size > chunk_bytes:
            chunks.append(current)
            current, size = [], 0
        current.append(rec)
        size += rec_size
    if current:
        chunks.append(current)
    return chunks


LOADER = ('(function(w,k,n,m,r){var d=w.NCReviewsData=w.NCReviewsData||{},'
          'p=d[k]=d[k]||{chunks:{}};if(m)p.meta=m;p.chunks[n]=r})')


def liquid_safe(s):
    """Text placed inside {% raw %}: make sure it cannot close the raw block or contain separators."""
    s = s.replace('{%', '{ %').replace('%}', '% }')
    s = s.replace(REC_SEP, '~ ~R~ ~').replace(FIELD_SEP, '~ ~F~ ~')
    return s


def ssr_record(r, compact):
    media = compact.get('m') or []
    m0 = media[0] if media else {}
    d = dt.datetime.fromtimestamp(compact['t'], dt.timezone.utc)
    fields = [
        compact['i'],
        str(compact['r']),
        compact['a'],
        '%d/%d/%d' % (d.month, d.day, d.year),
        d.strftime('%Y-%m-%d'),
        '1' if compact.get('v') else '',
        compact['b'],
        compact.get('it', ''),
        compact.get('rp', ''),
        str(len(media)),
        m0.get('t', ''),
        m0.get('s', '') or '',
        m0.get('l', '') or '',
        str(m0.get('w', '')),
        str(m0.get('h', '')),
        m0.get('c', ''),
        m0.get('a', ''),
        '.',
    ]
    return FIELD_SEP.join(liquid_safe(str(f)) for f in fields)


def liquid_str(s):
    if "'" not in s:
        return "'%s'" % s
    if '"' not in s:
        return '"%s"' % s
    raise ValueError('handle with both quote types: %r' % s)


def build(args):
    src = args.src
    theme = args.theme
    with open(os.path.join(src, 'summary.json'), encoding='utf-8') as fh:
        summary = json.load(fh)
    media_map = MediaMap(args.map, args.nova_files)
    assets_dir = os.path.join(theme, 'assets')
    snippets_dir = os.path.join(theme, 'snippets')

    # Remove data assets from an earlier run so stale chunks do not linger.
    for name in os.listdir(assets_dir):
        if name.startswith('reviews-data-') and name.endswith('.js'):
            os.remove(os.path.join(assets_dir, name))

    report, summary_rows, ssr_rows = [], [], []
    for entry in summary:
        handle = entry['handle']
        key = data_key(handle)
        path = os.path.join(src, (entry.get('file_slug') or handle) + '.json')
        reviews = []
        if os.path.exists(path):
            with open(path, encoding='utf-8') as fh:
                reviews = json.load(fh) or []
        seen, unique = set(), []
        # Featured order (the live widget's default order); reviews without a rank go last, newest first.
        def order(x):
            rank = x.get('featured_rank')
            return (0, rank, 0) if rank is not None else (1, 0, -(x.get('date_ms') or 0))
        for r in sorted(reviews, key=order):
            if r['id'] in seen:
                continue
            seen.add(r['id'])
            unique.append(r)
        reviews = unique
        collected = len(reviews)

        live_count = entry.get('review_count_live') or entry.get('review_count_attr') or 0
        live_avg = entry.get('average_rating_live') or entry.get('average_rating_attr') or 0
        dist_live = entry.get('rating_distribution') or {}
        dist_coll = {str(s): 0 for s in range(1, 6)}
        for r in reviews:
            dist_coll[str(int(r['rating']))] += 1
        if collected and collected >= live_count:
            count = collected
            dist = dist_coll
            avg = round(sum(int(s) * n for s, n in dist_coll.items()) / collected + 1e-9, 1)
        else:
            count = live_count
            dist = {str(s): int(dist_live.get(str(s), 0)) for s in range(1, 6)}
            if sum(dist.values()) != count:
                dist = dist_coll if collected else dist
            avg = round(float(live_avg), 1)

        handles = [handle] + [h for h in HANDLE_ALIASES.get(handle, []) if h != handle]
        compact = [compact_review(r, media_map) for r in reviews]
        row = {
            'handle': handle,
            'aliases': handles[1:],
            'key': key,
            'live_count': live_count,
            'live_avg': live_avg,
            'collected': collected,
            'count_used': count,
            'avg_used': avg,
            'chunks': 0,
            'bytes': [],
        }
        if count and compact:
            chunks = chunk_reviews(compact, args.first_chunk, args.chunk_kb * 1024)
            meta = {
                'n': count,
                'a': avg,
                'd': [dist['5'], dist['4'], dist['3'], dist['2'], dist['1']],
                'c': collected,
                'k': len(chunks),
            }
            for idx, chunk in enumerate(chunks, start=1):
                name = 'reviews-data-%s%s.js' % (key, '' if idx == 1 else '-%d' % idx)
                body = (
                    '/* Review data for %s (%d/%d). Generated by novacare-build/reviews/build_reviews_data.py; '
                    'do not edit. */\n%s(window,%s,%d,%s,%s);\n'
                    % (key, idx, len(chunks), LOADER, js_json(key), idx,
                       js_json(meta) if idx == 1 else '0', js_json(chunk))
                )
                with open(os.path.join(assets_dir, name), 'w', encoding='utf-8') as fh:
                    fh.write(body)
                row['bytes'].append(len(body.encode('utf-8')))
            row['chunks'] = len(chunks)
        if count:
            when = ', '.join(liquid_str(h) for h in handles)
            summary_rows.append(
                "    {%%- when %s -%%}%s|%d|%d|%d|%d|%d|%d|%s|%d|%d|."
                % (when, ('%.1f' % avg), count, dist['5'], dist['4'], dist['3'], dist['2'], dist['1'],
                   key, row['chunks'], collected)
            )
            if compact:
                recs = REC_SEP.join(ssr_record(r, c) for r, c in zip(reviews[:args.ssr], compact[:args.ssr]))
                ssr_rows.append("    {%%- when %s -%%}{%% raw %%}%s{%% endraw %%}" % (when, recs))
        report.append(row)

    now = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    snippet = []
    snippet.append('{%- comment -%}')
    snippet.append('  GENERATED by novacare-build/reviews/build_reviews_data.py (%s). Do not edit by hand: re-run' % now)
    snippet.append('  the script after new reviews are collected.')
    snippet.append('')
    snippet.append('  Review totals for the star badges (snippets/review-badge.liquid) and the reviews section')
    snippet.append('  (sections/reviews.liquid). Other sections should render review-badge, not this snippet.')
    snippet.append('  Each product is listed under its live handle and its Nova handle.')
    snippet.append('')
    snippet.append('  Parameters:')
    snippet.append('  - handle {String} product handle')
    snippet.append("  - mode {String} optional: blank = totals, 'ssr' = first featured reviews")
    snippet.append('')
    snippet.append('  Output (totals): "average|count|5star|4star|3star|2star|1star|data key|data chunks|collected|."')
    snippet.append('  or nothing when the product has no reviews.')
    snippet.append("  Output ('ssr'): records split by %s, fields split by %s:" % (REC_SEP, FIELD_SEP))
    snippet.append('  id, rating, author, card date, ISO date, verified (1 or blank), body, item type, store reply,')
    snippet.append('  media count, first media type (p/v), thumb url, large url, width, height, colour, alt, ".".')
    snippet.append('{%- endcomment -%}')
    snippet.append("{%- if mode == 'ssr' -%}")
    snippet.append('  {%- case handle -%}')
    snippet.extend(ssr_rows)
    snippet.append('  {%- endcase -%}')
    snippet.append('{%- else -%}')
    snippet.append('  {%- case handle -%}')
    snippet.extend(summary_rows)
    snippet.append('  {%- endcase -%}')
    snippet.append('{%- endif -%}')
    with open(os.path.join(snippets_dir, 'review-summary.liquid'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(snippet) + '\n')

    out = {
        'generated_at': now,
        'source': src,
        'media_map': media_map.path,
        'nova_files': media_map.nova_files,
        'media_urls_rewritten': media_map.hits,
        'products': report,
    }
    with open(os.path.join(HERE, 'last_run.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    # The captured media files the widget uses: upload these to the Nova store (Settings > Files), then re-run
    # with --nova-files (or a media_url_map.json) to serve them from Shopify's CDN.
    media_dir = args.media or os.path.join(src, 'media')
    if not os.path.isdir(media_dir) and os.path.isdir(os.path.join(SCRATCH_SRC, 'media')):
        media_dir = os.path.join(SCRATCH_SRC, 'media')
    missing = 0
    with open(os.path.join(HERE, 'media_files.txt'), 'w', encoding='utf-8') as fh:
        total = 0
        for name in sorted(media_map.used):
            path = os.path.join(media_dir, name)
            size = os.path.getsize(path) if os.path.exists(path) else 0
            missing += 0 if size else 1
            total += size
            fh.write('%s\t%d\n' % (name, size))
    print('media files used: %d (%.1f MB) -> novacare-build/reviews/media_files.txt' % (len(media_map.used), total / 1e6))
    if missing:
        print('note: %d of them are not in %s (sizes written as 0)' % (missing, media_dir))

    print('%-44s %8s %8s %6s %6s  %s' % ('handle', 'live', 'collect', 'avg', 'chunks', 'bytes'))
    for row in report:
        print('%-44s %8s %8s %6s %6s  %s%s' % (
            row['handle'], row['live_count'] or 0, row['collected'], row['avg_used'] or '-', row['chunks'],
            ','.join(str(b) for b in row['bytes']) or '-',
            ('  (+ %s)' % ', '.join(row['aliases'])) if row['aliases'] else ''))
    print('media map: %s%s, URLs rewritten: %d' % (media_map.path or 'none', ' + --nova-files' if media_map.nova_files else '',
                                                   media_map.hits))
    big = [b for row in report for b in row['bytes'] if b > 400 * 1024]
    if big:
        print('WARNING: data asset over 400 KB', file=sys.stderr)
        return 1
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--src', default=DEFAULT_SRC, help='normalized review capture (summary.json + <handle>.json)')
    ap.add_argument('--media', default=None,
                    help='folder with the downloaded media files (default <src>/media, else the scratchpad capture)')
    ap.add_argument('--theme', default=DEFAULT_THEME, help='theme root to write assets/ and snippets/ into')
    ap.add_argument('--map', default=DEFAULT_MAP, help='optional media URL map (JSON)')
    ap.add_argument('--ssr', type=int, default=12, help='featured reviews per product for server rendering')
    ap.add_argument('--first-chunk', type=int, default=48, help='reviews in the first (eagerly loaded) chunk')
    ap.add_argument('--chunk-kb', type=int, default=120, help='target size of the other chunks, in KB')
    ap.add_argument('--nova-files', action='store_true',
                    help='point every captured photo/poster at the Nova Files CDN under its local file name '
                         '(after uploading the files in media_files.txt to Settings > Files); a --map entry still wins')
    sys.exit(build(ap.parse_args()))


if __name__ == '__main__':
    main()
