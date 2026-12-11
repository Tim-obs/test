#!/usr/bin/env python3
"""Validate the NovaCare theme the way Shopify validates an uploaded theme.

Checks what the offline harness and theme-check do not fully cover:
  * section / block / settings schemas (ids, range steps, defaults, select options, name lengths,
    url and resource defaults, presets),
  * every JSON template, section group and config/settings_data.json against those schemas
    (section and block types, order lists, limits, and each setting VALUE by its type),
  * media references (shopify://shop_images/<file> must be one of the 244 files on Nova),
  * resource handles (products, pages, blogs, articles, menus, collections) against the payloads
    in novacare-build/tomorrow (unknown handles are warnings: they are created tomorrow),
  * file layout, JSON syntax, file sizes, schema translation keys.

Usage: python3 validate_theme.py [theme_dir] [--json report.json] [--quiet]
Exit code 1 when there is at least one ERROR.
"""
import json
import os
import re
import sys
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.dirname(HERE)
THEME = os.path.join(os.path.dirname(BUILD), 'novacare-theme')
TOMORROW = os.path.join(BUILD, 'tomorrow')
DOCS = os.path.join(BUILD, 'docs')

THEME_DIRS = {'assets', 'blocks', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'}
SECTION_TAGS = {'article', 'aside', 'div', 'footer', 'header', 'section'}
MAX_SECTIONS_PER_TEMPLATE = 25
MAX_BLOCKS_DEFAULT = 50
RANGE_MAX_STEPS = 101
LIQUID_SETTING_MAX = 50 * 1024
NAME_MAX = 25

issues = []  # (level, file, where, message)


def err(f, where, msg):
    issues.append(('ERROR', f, where, msg))


def warn(f, where, msg):
    issues.append(('WARN', f, where, msg))


def rel(p):
    return os.path.relpath(p, THEME)


def strip_json_comments(text):
    # Shopify JSON templates may start with a /* ... */ comment block.
    return re.sub(r'^\s*/\*.*?\*/', '', text, count=1, flags=re.S)


def load_json(path):
    try:
        with open(path, encoding='utf-8') as fh:
            return json.loads(strip_json_comments(fh.read()))
    except Exception as e:  # noqa: BLE001
        err(rel(path), '', f'invalid JSON: {e}')
        return None


# ----------------------------------------------------------------------------- known resources
def known_resources():
    res = {'product': set(), 'page': set(), 'blog': set(), 'article': set(), 'link_list': set(),
           'collection': {'all', 'frontpage'}, 'images': set()}
    pdir = os.path.join(TOMORROW, 'products')
    if os.path.isdir(pdir):
        for fn in os.listdir(pdir):
            if fn.endswith('.json'):
                h = fn[:-5].replace('.update', '')
                try:
                    meta = json.load(open(os.path.join(pdir, fn), encoding='utf-8')).get('_meta', {})
                    h = meta.get('handle', h)
                except Exception:  # noqa: BLE001
                    pass
                res['product'].add(h)
    res['product'].add('novacare-anti-choking-device')
    gdir = os.path.join(TOMORROW, 'pages')
    if os.path.isdir(gdir):
        res['page'].update(fn[:-5] for fn in os.listdir(gdir) if fn.endswith('.json'))
    adir = os.path.join(TOMORROW, 'blogs', 'articles')
    if os.path.isdir(adir):
        for fn in os.listdir(adir):
            if fn.endswith('.json') and '__' in fn:
                b, a = fn[:-5].split('__', 1)
                res['blog'].add(b)
                res['article'].add(f'{b}/{a}')
    try:
        menus = json.load(open(os.path.join(TOMORROW, 'navigation', 'menus.json'), encoding='utf-8'))

        def walk(o):
            if isinstance(o, dict):
                if isinstance(o.get('handle'), str) and ('items' in o or 'title' in o):
                    res['link_list'].add(o['handle'])
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(menus)
    except Exception:  # noqa: BLE001
        pass
    res['link_list'].update({'main-menu', 'footer'})
    try:
        imap = json.load(open(os.path.join(DOCS, 'image_map.json'), encoding='utf-8'))
        res['images'].update(imap.values() if isinstance(imap, dict) else imap)
    except Exception:  # noqa: BLE001
        pass
    return res


RES = known_resources()

# ----------------------------------------------------------------------------- schema loading
SCHEMA_RE = re.compile(r'\{%-?\s*schema\s*-?%\}(.*?)\{%-?\s*endschema\s*-?%\}', re.S)


def load_schema_locale():
    p = os.path.join(THEME, 'locales', 'en.default.schema.json')
    return load_json(p) if os.path.exists(p) else None


SCHEMA_LOCALE = None  # set in main()


def tr(value, f, where):
    """Resolve a t: key against en.default.schema.json; report missing keys."""
    if isinstance(value, str) and value.startswith('t:'):
        if SCHEMA_LOCALE is None:
            err(f, where, f'uses translation key {value!r} but locales/en.default.schema.json is missing')
            return value
        node = SCHEMA_LOCALE
        for part in value[2:].split('.'):
            if isinstance(node, dict) and part in node:
                node = node[part]
            else:
                err(f, where, f'missing schema translation {value!r}')
                return value
        return node if isinstance(node, str) else value
    return value


def parse_schema(path):
    with open(path, encoding='utf-8') as fh:
        src = fh.read()
    m = SCHEMA_RE.findall(src)
    if not m:
        return None
    if len(m) > 1:
        err(rel(path), 'schema', 'more than one {% schema %} tag')
    try:
        return json.loads(m[0])
    except Exception as e:  # noqa: BLE001
        err(rel(path), 'schema', f'invalid schema JSON: {e}')
        return None


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def on_step(v, mn, step):
    q = (v - mn) / step
    return abs(q - round(q)) < 1e-6


def check_setting_defs(settings, f, where):
    ids = set()
    for i, s in enumerate(settings or []):
        w = f'{where}.settings[{i}]'
        if not isinstance(s, dict) or 'type' not in s:
            err(f, w, 'setting without type')
            continue
        t = s['type']
        if t in ('header', 'paragraph'):
            if 'content' not in s:
                err(f, w, f'{t} needs "content"')
            continue
        sid = s.get('id')
        if not sid:
            err(f, w, f'{t} setting without id')
            continue
        w = f'{where}.settings.{sid}'
        if sid in ids:
            err(f, w, 'duplicate setting id')
        ids.add(sid)
        if 'label' not in s:
            err(f, w, 'missing label')
        else:
            tr(s['label'], f, w + '.label')
        d = s.get('default', None)
        has_d = 'default' in s
        if has_d and d == '':
            err(f, w, 'empty default ""; Shopify refuses the file (leave the default out instead)')
        if t == 'range':
            mn, mx, st = s.get('min'), s.get('max'), s.get('step', 1)
            if not (is_num(mn) and is_num(mx) and is_num(st)) or st <= 0 or mn >= mx:
                err(f, w, f'range needs numeric min < max and step > 0 (min={mn}, max={mx}, step={st})')
            else:
                steps = (mx - mn) / st
                if steps > RANGE_MAX_STEPS + 1e-9:
                    err(f, w, f'range has {steps:.0f} steps; Shopify allows at most {RANGE_MAX_STEPS}')
                if steps < 2 - 1e-9:
                    err(f, w, f'range has {steps + 1:.0f} positions; Shopify needs at least 3 (refuses the file)')
                if not on_step(mx, mn, st):
                    err(f, w, f'range max {mx} is not min + n*step')
                if not has_d:
                    err(f, w, 'range setting needs a default')
                elif not is_num(d) or d < mn or d > mx or not on_step(d, mn, st):
                    err(f, w, f'range default {d!r} outside [{mn},{mx}] or not on step {st}')
        elif t in ('select', 'radio'):
            opts = s.get('options')
            if not opts or not all(isinstance(o, dict) and 'value' in o and 'label' in o for o in opts):
                err(f, w, f'{t} needs options with value and label')
            else:
                vals = [o['value'] for o in opts]
                if len(set(vals)) != len(vals):
                    err(f, w, 'duplicate option values')
                if has_d and d not in vals:
                    err(f, w, f'default {d!r} is not one of the options {vals}')
                for o in opts:
                    tr(o['label'], f, w + '.options')
        elif t == 'checkbox':
            if has_d and not isinstance(d, bool):
                err(f, w, f'checkbox default must be true/false, got {d!r}')
        elif t == 'number':
            if has_d and d is not None and not is_num(d):
                err(f, w, f'number default must be a number, got {d!r}')
        elif t == 'url':
            if has_d and d not in ('/collections', '/collections/all'):
                err(f, w, f'url default can only be "/collections" or "/collections/all", got {d!r}')
        elif t == 'link_list':
            if has_d and d not in ('main-menu', 'footer'):
                err(f, w, f'link_list default can only be "main-menu" or "footer", got {d!r}')
        elif t in ('image_picker', 'video', 'product', 'collection', 'page', 'blog', 'article',
                   'product_list', 'collection_list', 'metaobject', 'metaobject_list'):
            if has_d:
                err(f, w, f'{t} settings cannot have a default')
        elif t == 'richtext':
            if has_d and isinstance(d, str) and d.strip() and not re.match(r'^\s*<(p|ul|ol|h[1-6])[\s>]', d):
                err(f, w, 'richtext default must start with <p>, <ul>, <ol> or <h1>-<h6>')
        elif t == 'inline_richtext':
            if has_d and isinstance(d, str) and re.search(r'<(p|div|ul|ol|li|h[1-6])[\s>]', d):
                err(f, w, 'inline_richtext default cannot contain block tags')
        elif t == 'font_picker':
            if not has_d:
                err(f, w, 'font_picker needs a default')
        elif t == 'color':
            if has_d and d not in ('', None) and not COLOR_RE.match(str(d)):
                err(f, w, f'color default {d!r} is not a valid color')
        elif t == 'liquid':
            if has_d and isinstance(d, str) and len(d.encode()) > LIQUID_SETTING_MAX:
                err(f, w, 'liquid default larger than 50 KB')
        elif t in ('text', 'textarea', 'html', 'video_url', 'color_background', 'color_scheme',
                   'color_scheme_group', 'text_alignment'):
            pass
        else:
            err(f, w, f'unknown setting type {t!r}')
    return ids


COLOR_RE = re.compile(r'^(#[0-9a-fA-F]{3,4}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8}|rgba?\([^)]*\)|transparent)$')


def check_section_schema(name, schema, f, is_block_file=False):
    w = 'schema'
    if 'name' not in schema:
        err(f, w, 'schema needs a name')
    else:
        nm = tr(schema['name'], f, w + '.name')
        if isinstance(nm, str) and len(nm) > NAME_MAX:
            err(f, w, f'name {nm!r} is longer than {NAME_MAX} characters')
    if 'tag' in schema and schema['tag'] not in SECTION_TAGS:
        err(f, w, f'tag {schema["tag"]!r} not allowed')
    if 'enabled_on' in schema and 'disabled_on' in schema:
        err(f, w, 'enabled_on and disabled_on cannot both be set')
    ids = check_setting_defs(schema.get('settings'), f, w)
    blocks = {}
    for i, b in enumerate(schema.get('blocks') or []):
        bw = f'{w}.blocks[{i}]'
        bt = b.get('type')
        if not bt:
            err(f, bw, 'block without type')
            continue
        if bt in ('@app', '@theme'):
            blocks[bt] = set()
            continue
        if bt in blocks:
            err(f, bw, f'duplicate block type {bt!r}')
        if 'name' not in b:
            # a reference to a theme block (blocks/<type>.liquid) has only a type
            if not os.path.exists(os.path.join(THEME, 'blocks', bt + '.liquid')):
                err(f, bw, f'block {bt!r} needs a name')
        else:
            bn = tr(b['name'], f, bw + '.name')
            if isinstance(bn, str) and len(bn) > NAME_MAX:
                err(f, bw, f'block name {bn!r} is longer than {NAME_MAX} characters')
        blocks[bt] = check_setting_defs(b.get('settings'), f, f'{bw}({bt})')
    mb = schema.get('max_blocks', MAX_BLOCKS_DEFAULT)
    if not isinstance(mb, int) or mb < 1 or mb > MAX_BLOCKS_DEFAULT:
        err(f, w, f'max_blocks must be 1..{MAX_BLOCKS_DEFAULT}')
    return ids, blocks


def load_sections():
    out = {}
    sdir = os.path.join(THEME, 'sections')
    for fn in sorted(os.listdir(sdir)):
        if not fn.endswith('.liquid'):
            continue
        p = os.path.join(sdir, fn)
        schema = parse_schema(p)
        name = fn[:-7]
        if schema is None:
            warn(rel(p), 'schema', 'section without schema (cannot be used in JSON templates)')
            continue
        ids, blocks = check_section_schema(name, schema, rel(p))
        out[name] = {'schema': schema, 'ids': ids, 'blocks': blocks}
    return out


def load_theme_blocks():
    out = {}
    bdir = os.path.join(THEME, 'blocks')
    if not os.path.isdir(bdir):
        return out
    for fn in sorted(os.listdir(bdir)):
        if fn.endswith('.liquid'):
            p = os.path.join(bdir, fn)
            schema = parse_schema(p) or {}
            ids, blocks = check_section_schema(fn[:-7], schema, rel(p), True)
            out[fn[:-7]] = {'schema': schema, 'ids': ids, 'blocks': blocks}
    return out


SECTIONS = {}  # set in main()
THEME_BLOCKS = {}


def setting_defs(schema):
    return {s['id']: s for s in (schema.get('settings') or []) if isinstance(s, dict) and s.get('id')}


def block_defs(schema):
    return {b['type']: b for b in (schema.get('blocks') or []) if isinstance(b, dict) and b.get('type')}


# ----------------------------------------------------------------------------- value checks
class TagCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.top = []
        self.tags = set()
        self.top_text = False

    def handle_starttag(self, tag, attrs):
        if self.depth == 0:
            self.top.append(tag)
        self.tags.add(tag)
        if tag not in ('br', 'img', 'hr', 'wbr'):
            self.depth += 1

    def handle_endtag(self, tag):
        if tag not in ('br', 'img', 'hr', 'wbr'):
            self.depth = max(0, self.depth - 1)

    def handle_data(self, data):
        if self.depth == 0 and data.strip():
            self.top_text = True


RICH_TOP = {'p', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'}
RICH_INNER = RICH_TOP | {'li', 'a', 'b', 'strong', 'i', 'em', 'u', 'span', 'br'}
INLINE_OK = {'a', 'b', 'strong', 'i', 'em', 'u', 'span', 'br', 'sup', 'sub'}
URL_RE = re.compile(r'^(|/.*|#.*|https?://\S+|mailto:\S+|tel:\S+|sms:\S+|shopify://\S+)$')
IMG_RE = re.compile(r'^shopify://shop_images/(.+)$')
FONT_RE = re.compile(r'^[a-z0-9_]+_[nio][1-9]$')


def check_value(sdef, v, f, w):
    t = sdef.get('type')
    if v is None:
        return
    if t == 'range':
        mn, mx, st = sdef.get('min'), sdef.get('max'), sdef.get('step', 1)
        if not is_num(v):
            err(f, w, f'range value must be a number, got {v!r}')
        elif is_num(mn) and is_num(mx) and is_num(st) and st > 0 and (v < mn or v > mx or not on_step(v, mn, st)):
            err(f, w, f'range value {v} outside [{mn},{mx}] or not on step {st}')
    elif t in ('select', 'radio'):
        vals = [o.get('value') for o in sdef.get('options') or []]
        if v not in vals:
            err(f, w, f'{v!r} is not one of {vals}')
    elif t == 'checkbox':
        if not isinstance(v, bool):
            err(f, w, f'checkbox value must be true/false, got {v!r}')
    elif t == 'number':
        if v != '' and not is_num(v):
            err(f, w, f'number value must be a number, got {v!r}')
    elif t in ('text', 'textarea', 'html', 'liquid', 'richtext', 'inline_richtext', 'url', 'video_url',
               'image_picker', 'video', 'color', 'color_background', 'font_picker', 'text_alignment',
               'product', 'collection', 'page', 'blog', 'article', 'link_list', 'color_scheme'):
        if not isinstance(v, str):
            err(f, w, f'{t} value must be a string, got {type(v).__name__}')
            return
        if t == 'liquid' and len(v.encode()) > LIQUID_SETTING_MAX:
            err(f, w, f'liquid value is {len(v.encode())} bytes; Shopify allows {LIQUID_SETTING_MAX}')
        if t == 'liquid' and re.search(r'\{%-?\s*(schema|section|sections|layout|javascript|stylesheet|content_for)\b', v):
            err(f, w, 'liquid setting uses a tag that is not allowed there (schema/section/sections/layout/javascript/stylesheet/content_for)')
        if t == 'richtext' and v.strip():
            p = TagCollector()
            p.feed(v)
            bad_top = [x for x in p.top if x not in RICH_TOP]
            if p.top_text or bad_top:
                err(f, w, f'richtext must be wrapped in <p>/<ul>/<ol>/<h1-6> (top-level: {bad_top or "bare text"})')
            bad = sorted(p.tags - RICH_INNER)
            if bad:
                warn(f, w, f'richtext contains tags the editor may strip: {bad}')
        if t == 'inline_richtext' and v.strip():
            p = TagCollector()
            p.feed(v)
            bad = sorted(p.tags - INLINE_OK)
            if bad:
                err(f, w, f'inline_richtext cannot contain {bad}')
        if t == 'url' and not URL_RE.match(v.strip()):
            err(f, w, f'url value {v!r} is not a valid link')
        if t == 'url' and v.startswith('shopify://'):
            check_shopify_ref(v, f, w)
        if t == 'image_picker' and v:
            m = IMG_RE.match(v)
            if not m:
                err(f, w, f'image_picker value {v!r} must be shopify://shop_images/<file>')
            elif RES['images'] and m.group(1) not in RES['images']:
                err(f, w, f'image {m.group(1)!r} is not one of the files uploaded to Nova')
        if t == 'video' and v and not v.startswith('shopify://files/videos/'):
            err(f, w, f'video value {v!r} must be shopify://files/videos/<file>')
        if t == 'video_url' and v and not re.match(r'^https?://(www\.)?(youtube\.com|youtu\.be|vimeo\.com)/', v):
            err(f, w, f'video_url only accepts YouTube or Vimeo links, got {v!r}')
        if t == 'color' and v and not COLOR_RE.match(v):
            err(f, w, f'color value {v!r} is not a valid color')
        if t == 'font_picker' and not FONT_RE.match(v):
            err(f, w, f'font_picker value {v!r} is not a font handle')
        if t == 'text_alignment' and v not in ('left', 'center', 'right'):
            err(f, w, f'text_alignment value {v!r}')
        if t in ('product', 'collection', 'page', 'blog', 'article', 'link_list') and v:
            known = RES.get(t, set())
            if known and v not in known:
                warn(f, w, f'{t} {v!r} does not exist in the prepared store data (tomorrow/)')
    elif t in ('product_list', 'collection_list'):
        if not isinstance(v, list):
            err(f, w, f'{t} value must be a list')
        else:
            lim = sdef.get('limit', 50)
            if len(v) > lim:
                err(f, w, f'{t} has {len(v)} entries; limit {lim}')
            kind = 'product' if t == 'product_list' else 'collection'
            for h in v:
                if RES[kind] and h not in RES[kind]:
                    warn(f, w, f'{kind} {h!r} does not exist in the prepared store data')
    elif t in ('header', 'paragraph'):
        err(f, w, f'{t} is not a setting and cannot hold a value')


def check_shopify_ref(v, f, w):
    m = re.match(r'^shopify://([a-z_]+)/(.+)$', v)
    if not m:
        err(f, w, f'bad shopify:// reference {v!r}')
        return
    kind, h = m.groups()
    table = {'products': 'product', 'collections': 'collection', 'pages': 'page', 'blogs': 'blog'}
    if kind in table:
        known = RES[table[kind]]
        if kind == 'blogs' and '/' in h:
            if RES['article'] and h not in RES['article']:
                warn(f, w, f'article {h!r} does not exist in the prepared store data')
        elif known and h not in known:
            warn(f, w, f'{table[kind]} {h!r} does not exist in the prepared store data (tomorrow/)')
    elif kind not in ('policies', 'search', 'shop_images', 'files'):
        warn(f, w, f'unusual shopify:// link kind {kind!r}')


def check_settings_values(defs, values, f, w):
    if values is None:
        return
    if not isinstance(values, dict):
        err(f, w, 'settings must be an object')
        return
    for k, v in values.items():
        if k not in defs:
            err(f, f'{w}.{k}', 'setting does not exist in the schema')
            continue
        check_value(defs[k], v, f, f'{w}.{k}')


def check_section_instance(key, sec, f, context):
    w = f'sections.{key}'
    if not isinstance(sec, dict):
        err(f, w, 'section must be an object')
        return
    st = sec.get('type')
    if st not in SECTIONS:
        err(f, w, f'section type {st!r} has no sections/{st}.liquid with a schema')
        return
    schema = SECTIONS[st]['schema']
    # where may this section be used
    kind, ident = context
    en, dis = schema.get('enabled_on'), schema.get('disabled_on')
    if kind == 'template':
        base = ident.split('.')[0]
        if en and base not in (en.get('templates') or []) and '*' not in (en.get('templates') or []):
            err(f, w, f'section {st!r} is not enabled on {base} templates (enabled_on)')
        if dis and (base in (dis.get('templates') or []) or '*' in (dis.get('templates') or [])):
            err(f, w, f'section {st!r} is disabled on {base} templates (disabled_on)')
    else:
        if en and ident not in (en.get('groups') or []) and '*' not in (en.get('groups') or []):
            err(f, w, f'section {st!r} is not enabled in the {ident} group (enabled_on)')
        if dis and (ident in (dis.get('groups') or []) or '*' in (dis.get('groups') or [])):
            err(f, w, f'section {st!r} is disabled in the {ident} group (disabled_on)')
    for k in sec:
        if k not in ('type', 'settings', 'blocks', 'block_order', 'disabled', 'custom_css', 'name', 'static'):
            warn(f, w, f'unknown key {k!r} in section instance')
    if 'disabled' in sec and not isinstance(sec['disabled'], bool):
        err(f, w, 'disabled must be true/false')
    check_settings_values(setting_defs(schema), sec.get('settings'), f, w + '.settings')
    blocks = sec.get('blocks') or {}
    order = sec.get('block_order')
    bdefs = block_defs(schema)
    if blocks and order is None:
        err(f, w, 'blocks without block_order')
    if order is not None:
        if not isinstance(order, list):
            err(f, w, 'block_order must be a list')
            order = []
        if len(set(order)) != len(order):
            err(f, w, 'block_order has duplicates')
        missing = [b for b in order if b not in blocks]
        if missing:
            err(f, w, f'block_order lists blocks that do not exist: {missing}')
        notlisted = [b for b in blocks if b not in order and not (blocks[b] or {}).get('static')]
        if notlisted:
            err(f, w, f'blocks not in block_order: {notlisted}')
    mb = schema.get('max_blocks', MAX_BLOCKS_DEFAULT)
    if len(blocks) > mb:
        err(f, w, f'{len(blocks)} blocks; the section allows {mb}')
    counts = {}
    for bk, b in blocks.items():
        bw = f'{w}.blocks.{bk}'
        bt = (b or {}).get('type')
        counts[bt] = counts.get(bt, 0) + 1
        if bt in bdefs:
            check_settings_values(setting_defs(bdefs[bt]), b.get('settings'), f, bw + '.settings')
            lim = bdefs[bt].get('limit')
            if lim and counts[bt] > lim:
                err(f, bw, f'more than {lim} blocks of type {bt!r}')
        elif isinstance(bt, str) and bt.startswith('shopify://apps/') and '@app' in bdefs:
            pass
        elif bt in THEME_BLOCKS and '@theme' in bdefs:
            check_settings_values(setting_defs(THEME_BLOCKS[bt]['schema']), b.get('settings'), f, bw + '.settings')
        else:
            err(f, bw, f'block type {bt!r} is not defined in section {st!r}')


def check_sections_container(data, f, context):
    if not isinstance(data, dict):
        err(f, '', 'must be an object')
        return
    secs, order = data.get('sections'), data.get('order')
    if not isinstance(secs, dict) or not isinstance(order, list):
        err(f, '', 'needs "sections" (object) and "order" (list)')
        return
    if len(secs) > MAX_SECTIONS_PER_TEMPLATE:
        err(f, '', f'{len(secs)} sections; Shopify allows {MAX_SECTIONS_PER_TEMPLATE} per template/group')
    if len(set(order)) != len(order):
        err(f, 'order', 'duplicate keys in order')
    for k in order:
        if k not in secs:
            err(f, 'order', f'order lists {k!r} which is not in sections')
    for k in secs:
        if k not in order:
            err(f, 'order', f'section {k!r} is missing from order')
        if not re.match(r'^[A-Za-z0-9_-]+$', k):
            err(f, f'sections.{k}', 'section key may only contain letters, digits, - and _')
    for k, s in secs.items():
        check_section_instance(k, s, f, context)


def check_templates():
    tdir = os.path.join(THEME, 'templates')
    for root, _, files in os.walk(tdir):
        for fn in sorted(files):
            p = os.path.join(root, fn)
            f = rel(p)
            if fn.endswith('.json'):
                if not re.match(r'^[a-z0-9_\-]+(\.[A-Za-z0-9_\-]+)?\.json$', fn):
                    err(f, '', 'template file name must be <type>[.<suffix>].json')
                data = load_json(p)
                if data is None:
                    continue
                if 'wrapper' in data and not isinstance(data['wrapper'], str):
                    err(f, 'wrapper', 'wrapper must be a string')
                if 'layout' in data and data['layout'] is not False and not isinstance(data['layout'], str):
                    err(f, 'layout', 'layout must be a layout name or false')
                ttype = fn.split('.')[0]
                if 'customers' in os.path.relpath(p, tdir):
                    ttype = 'customers/' + ttype
                check_sections_container(data, f, ('template', fn.split('.')[0]))
            elif fn.endswith('.liquid'):
                if fn.split('.')[0] + '.json' in files:
                    err(f, '', 'both a .json and a .liquid template exist for the same name')


def check_groups():
    sdir = os.path.join(THEME, 'sections')
    for fn in sorted(os.listdir(sdir)):
        if fn.endswith('.json'):
            p = os.path.join(sdir, fn)
            data = load_json(p)
            if data is None:
                continue
            gtype = data.get('type')
            if not (gtype in ('header', 'footer', 'aside') or (isinstance(gtype, str) and gtype.startswith('custom.'))):
                err(rel(p), 'type', f'section group type must be header, footer, aside or custom.<name>; got {gtype!r}')
            if 'name' not in data:
                err(rel(p), 'name', 'section group needs a name')
            check_sections_container(data, rel(p), ('group', gtype))


def check_settings_data():
    sp = os.path.join(THEME, 'config', 'settings_schema.json')
    dp = os.path.join(THEME, 'config', 'settings_data.json')
    schema = load_json(sp) if os.path.exists(sp) else None
    if not isinstance(schema, list):
        err('config/settings_schema.json', '', 'must be a list of setting groups')
        return
    defs = {}
    for gi, g in enumerate(schema):
        if g.get('name') == 'theme_info':
            continue
        ids = check_setting_defs(g.get('settings'), 'config/settings_schema.json', f'[{gi}]{g.get("name")}')
        for s in g.get('settings') or []:
            if s.get('id'):
                if s['id'] in defs:
                    err('config/settings_schema.json', s['id'], 'duplicate global setting id')
                defs[s['id']] = s
    if not os.path.exists(dp):
        return
    data = load_json(dp)
    if not isinstance(data, dict):
        return
    cur = data.get('current')
    if isinstance(cur, str):
        cur = (data.get('presets') or {}).get(cur)
    if isinstance(cur, dict):
        vals = {k: v for k, v in cur.items() if k not in ('sections', 'content_for_index', 'blocks')}
        check_settings_values(defs, vals, 'config/settings_data.json', 'current')
    for pn, pv in (data.get('presets') or {}).items():
        if isinstance(pv, dict):
            vals = {k: v for k, v in pv.items() if k not in ('sections', 'content_for_index', 'blocks')}
            check_settings_values(defs, vals, 'config/settings_data.json', f'presets.{pn}')


def check_presets():
    for name, info in SECTIONS.items():
        f = f'sections/{name}.liquid'
        schema = info['schema']
        sdefs = setting_defs(schema)
        bdefs = block_defs(schema)
        for i, pr in enumerate(schema.get('presets') or []):
            w = f'presets[{i}]'
            if 'name' not in pr:
                err(f, w, 'preset needs a name')
            check_settings_values(sdefs, pr.get('settings'), f, w + '.settings')
            blocks = pr.get('blocks') or []
            if isinstance(blocks, dict):
                blocks = list(blocks.values())
            for j, b in enumerate(blocks):
                bt = b.get('type')
                if bt not in bdefs and not (bt in THEME_BLOCKS and '@theme' in bdefs):
                    err(f, f'{w}.blocks[{j}]', f'preset block type {bt!r} not defined')
                elif bt in bdefs:
                    check_settings_values(setting_defs(bdefs[bt]), b.get('settings'), f, f'{w}.blocks[{j}].settings')
        if schema.get('presets') and (schema.get('enabled_on') is None) and name.startswith('main-'):
            warn(f, 'presets', 'main-* section has presets (it would show in "Add section")')
        if 'default' in schema:
            d = schema['default']
            check_settings_values(sdefs, d.get('settings'), f, 'default.settings')


def check_files():
    total = 0
    for entry in sorted(os.listdir(THEME)):
        p = os.path.join(THEME, entry)
        if entry.startswith('.'):
            continue
        if os.path.isdir(p) and entry not in THEME_DIRS:
            warn(entry, '', 'folder is not part of a Shopify theme and will be left out of the ZIP')
        elif os.path.isfile(p):
            warn(entry, '', 'file at the theme root is not part of a Shopify theme and will be left out of the ZIP')
    for d in THEME_DIRS:
        dp = os.path.join(THEME, d)
        if not os.path.isdir(dp):
            if d in ('layout', 'config', 'sections', 'snippets', 'templates', 'locales', 'assets'):
                err(d, '', 'required theme folder is missing')
            continue
        for root, dirs, files in os.walk(dp):
            if root != dp and not (d == 'templates' and os.path.basename(root) == 'customers'):
                err(rel(root), '', 'nested folders are not allowed here')
            for fn in files:
                p = os.path.join(root, fn)
                sz = os.path.getsize(p)
                total += sz
                f = rel(p)
                if fn.startswith('.'):
                    warn(f, '', 'hidden file (will be left out of the ZIP)')
                    continue
                if not re.match(r'^[A-Za-z0-9_.\-]+$', fn):
                    err(f, '', 'file name has characters Shopify does not accept')
                if fn.endswith('.json'):
                    load_json(p)
                if d in ('sections', 'snippets', 'layout', 'templates', 'blocks') and fn.endswith('.liquid') and sz > 256 * 1024:
                    err(f, '', f'{sz // 1024} KB; Liquid files should stay under 256 KB')
                if d == 'assets' and fn.endswith(('.js', '.css')) and sz > 1024 * 1024:
                    warn(f, '', f'{sz // 1024} KB asset; large for a page asset')
                if d == 'assets' and sz > 20 * 1024 * 1024:
                    err(f, '', 'asset over 20 MB')
    for req in ('layout/theme.liquid', 'config/settings_schema.json', 'locales/en.default.json'):
        if not os.path.exists(os.path.join(THEME, req)):
            err(req, '', 'required file is missing')
    if total > 50 * 1024 * 1024:
        err('theme', '', f'theme is {total / 1048576:.1f} MB; a ZIP upload must stay under 50 MB')
    return total


LIQUID_TOKEN = re.compile(r'(\{%.*?%\}|\{\{.*?\}\}?)', re.S)
RAW_BODIES = re.compile(r'(\{%-?\s*(raw|schema)\s*-?%\}).*?(\{%-?\s*end\2\s*-?%\})', re.S)


def check_liquid_tokens():
    """Shopify's tokenizer ends an output tag at the first '}': '{{ x | append: '{y}' }}' fails to parse there."""
    for d in ('layout', 'sections', 'snippets', 'templates', 'blocks'):
        for root, _dirs, files in os.walk(os.path.join(THEME, d)):
            for fn in files:
                if not fn.endswith('.liquid'):
                    continue
                p = os.path.join(root, fn)
                src = RAW_BODIES.sub(lambda m: m.group(1) + m.group(3), open(p, encoding='utf-8').read())
                for m in LIQUID_TOKEN.finditer(src):
                    t = m.group(0)
                    if t.startswith('{{') and not t.endswith('}}'):
                        err(rel(p), f'line {src[:m.start()].count(chr(10)) + 1}',
                            'output tag holds a "}" before its closing "}}" (Shopify: "not properly terminated")')


def check_locales():
    """Shopify drops a whole locale file with a value over 1000 characters or more than 3400 keys."""
    ld = os.path.join(THEME, 'locales')
    if not os.path.isdir(ld):
        return
    for fn in sorted(os.listdir(ld)):
        if not fn.endswith('.json'):
            continue
        p = os.path.join(ld, fn)
        data = load_json(p)
        if not isinstance(data, dict):
            continue
        count = 0
        stack = [('', data)]
        while stack:
            path, o = stack.pop()
            for k, v in o.items():
                kp = f'{path}.{k}' if path else k
                if isinstance(v, dict):
                    stack.append((kp, v))
                else:
                    count += 1
                    if isinstance(v, str) and len(v) > 1000:
                        err(rel(p), kp, f'{len(v)} characters; Shopify refuses the whole file above 1000')
        if count > 3400:
            err(rel(p), '', f'{count} keys; Shopify refuses the file above 3400')


def main(argv):
    global THEME, SCHEMA_LOCALE, SECTIONS, THEME_BLOCKS
    args = [a for i, a in enumerate(argv) if not a.startswith('--') and (i == 0 or argv[i - 1] != '--json')]
    if args:
        THEME = os.path.abspath(args[0])
    SCHEMA_LOCALE = load_schema_locale()
    SECTIONS = load_sections()
    THEME_BLOCKS = load_theme_blocks()
    total = check_files()
    check_templates()
    check_groups()
    check_settings_data()
    check_presets()
    check_liquid_tokens()
    check_locales()
    errors = [i for i in issues if i[0] == 'ERROR']
    warns = [i for i in issues if i[0] == 'WARN']
    if '--json' in argv:
        out = argv[argv.index('--json') + 1]
        json.dump([dict(zip(('level', 'file', 'where', 'message'), i)) for i in issues], open(out, 'w'), indent=1)
    if '--quiet' not in argv:
        for lvl, f, w, m in issues:
            print(f'{lvl:5} {f}{(" " + w) if w else ""}: {m}')
    print(f'\n{len(SECTIONS)} sections, {len(THEME_BLOCKS)} theme blocks, {total / 1048576:.2f} MB; '
          f'{len(errors)} errors, {len(warns)} warnings')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
