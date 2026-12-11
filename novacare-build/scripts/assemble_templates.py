#!/usr/bin/env python3
"""Assemble the 9 product templates of the NovaCare theme from the verified instance specs.

    python3 novacare-build/scripts/assemble_templates.py            # write templates/product*.json, print a summary
    python3 novacare-build/scripts/assemble_templates.py --check    # write nothing; exit 1 if a template is out of date
    python3 novacare-build/scripts/assemble_templates.py --theme <dir> --specs <dir>

Standard library only. The spec files are the single source: to change a template, change its spec file and re-run.

Inputs (SPECS = /home/user/test/novacare-build/specs unless --specs; a copy of the scratchpad build/specs text files):
- section "main":      SPECS/product-main/main_instance.json (product.json) or main_instance_<suffix>.json.
                       These hold the verified bundle_offer blocks (device, fire guard, visor only).
- lower sections:      SPECS/product-lower/instances.json or instances_<suffix>.json: a list of
                       {key, type, settings, blocks, block_order} in live order.
- reviews:             the list's placeholder {"key": "reviews", "type": "reviews", "settings": {...}} becomes section
                       key 17746812050cae0cb9 with type + settings from SPECS/reviews/instance.json; settings given in
                       the placeholder override the instance settings for that template only.
- live order:          SPECS/product-lower/content/products__<handle>__sections.json ("order") is the cross-check.

Output: templates/product.json and templates/product.<suffix>.json, pretty JSON (2-space indent, UTF-8, no comment
header), deterministic (same input -> same bytes). Each section is written as Shopify writes it: type, blocks,
block_order, then settings.

Guards (exit 1 when one fails, nothing is written):
- order = "main" + the list order, equal to the live order; the reviews section sits where the live page has it;
- at most 25 sections per template, block_order consistent with blocks, unique keys;
- the bundle offer only on product / fire-guard / visor; "Add free gifts to the cart" (add_gifts) ON, with
  every gift / reward handle a $0.00 gift product (handle ending in -gift);
  on product.json the offer is limited (only_handles) to the device handles, so the Christmas product shows none;
- no CA market numbers (CAD prices, the CA fire guard deal) and no fake review counts in any template value;
- every templateSuffix in novacare-build/tomorrow/products/*.json names a template built here, and the product it
  belongs to is one CONVENTIONS "Template names" assigns to that template.
"""
import argparse
import glob
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.dirname(HERE)
DEFAULT_THEME = os.path.join(os.path.dirname(BUILD), 'novacare-theme')
DEFAULT_SPECS = '/home/user/test/novacare-build/specs'  # durable copy of the instance specs (was the scratchpad build/specs)
TOMORROW_PRODUCTS = os.path.join(BUILD, 'tomorrow', 'products')

MAX_SECTIONS = 25
REVIEWS_KEY = '17746812050cae0cb9'
REVIEWS_PLACEHOLDER = 'reviews'

# template name, template suffix (None = default), live handle of the order cross-check, product handles
# (CONVENTIONS "Template names"), where the reviews section goes (previous key, next key; None = last).
DEVICE = 'novacare-anti-choking-device'
TEMPLATES = [
    ('product', None, DEVICE,
     [DEVICE, 'christmas-gift-service-\U0001F381'],
     ('custom_liquid_hVpMtC', 'rich_text_qdtVDC')),
    ('product.accessory', 'accessory', 'adult-mask-child-mask',
     ['adult-mask-child-mask', 'universal-guide-tube', 'express-shipping-protection', 'free-2-years-warranty'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.fire-guard', 'fire-guard', 'novacare-fire-guard',
     ['novacare-fire-guard'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.family-hero-kit', 'family-hero-kit', 'novacare-family-hero-kit',
     ['novacare-family-hero-kit'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.pouch', 'pouch', 'novacare-emergency-access-pouch',
     ['novacare-emergency-access-pouch'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.fire-blanket', 'fire-blanket', 'novacare-emergency-fire-blanket',
     ['novacare-emergency-fire-blanket'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.first-aid-kit', 'first-aid-kit', 'novacare-first-aid-kit',
     ['novacare-first-aid-kit'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.xl-mask', 'xl-mask', 'xl-mask-extended-coverage',
     ['xl-mask-extended-coverage'],
     ('custom_liquid_jpmd9G', 'rich_text_qdtVDC')),
    ('product.visor', 'visor', 'novacare-2-in-1-day-night-anti-glare-visor',
     ['novacare-2-in-1-day-night-anti-glare-visor'],
     ('ncv_reviews_h', None)),
]
OFFER_TEMPLATES = {'product', 'product.fire-guard', 'product.visor'}
# Handles the device offer of product.json may name; the Christmas product must not be one of them.
DEVICE_OFFER_HANDLES = {DEVICE, 'novacare-one-button-anti-choking-device'}

# CA market values (CAD price list and the CA-only fire guard deal, spec src/apps/offers/spec.md) and fake review
# counts: none may appear in a template value. Plain numbers are matched as whole amounts.
CA_AMOUNTS = ['69.99', '24.99', '16.99', '15.00', '45.99', '4.99', '55.00', '54.09', '87.72', '109.66']
CA_FIRE_GUARD = ['59.99', '89.99', 'Panel + Garage', 'BUNDLE & SAVE']  # only checked on product.fire-guard
FAKE_COUNTS = ['5,241', '3,543', '1,522']
# Visor page CSS (live: main section CSS) that one of the visor's own sections must carry.
VISOR_PAGE_CSS = ['#MainContent{background:#0B0B0B}',
                  '[id^="shopify-section-"][id$="__17746812050cae0cb9"]{background:#FFFFFF}']
# product.json sections that only the device shows; on any other product (Christmas service) they hide themselves.
DEVICE_ONLY_SECTIONS = ['custom_liquid_iW3AAJ', 'custom_liquid_hVpMtC']
DEVICE_ONLY_IF = "{%- if product.handle == 'novacare-anti-choking-device' or "
DEVICE_ONLY_ELSE = '{%- else -%}\n<style>#shopify-section-{{ section.id }} { display: none; }</style>\n{%- endif -%}'
# Merchant copy that names a US price equal to a CA list amount: (template, exact text, why). The text is left out of
# the CA scan only; an entry whose text is no longer in the template is reported as stale.
US_TEXT_EXCEPTIONS = [
    ('product.family-hero-kit', 'Family First Aid Kit, 74 pieces — <strong>$24.99</strong>',
     'kit contents list in the merchant tab (same text as the live page); $24.99 is the US price of '
     'novacare-first-aid-kit, tomorrow/products/novacare-first-aid-kit.json'),
]


class Fail(Exception):
    pass


def load(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def section_entry(src, where):
    """A section as Shopify writes it: type, blocks, block_order, custom_css/disabled, settings."""
    if not isinstance(src, dict) or not src.get('type'):
        raise Fail(f'{where}: section without a type')
    out = {'type': src['type']}
    blocks = src.get('blocks') or {}
    if isinstance(blocks, list):
        raise Fail(f'{where}: blocks must be an object keyed by block id')
    order = src.get('block_order') or []
    if blocks or order:
        if len(set(order)) != len(order):
            raise Fail(f'{where}: duplicate ids in block_order')
        missing = [b for b in order if b not in blocks]
        unlisted = [b for b in blocks if b not in order and not (blocks[b] or {}).get('static')]
        if missing or unlisted:
            raise Fail(f'{where}: block_order/blocks mismatch (missing {missing}, not listed {unlisted})')
        out['blocks'] = {}
        for bid, block in blocks.items():
            b = {'type': block['type']}
            for extra in ('static', 'disabled'):
                if extra in block:
                    b[extra] = block[extra]
            b['settings'] = block.get('settings') or {}
            out['blocks'][bid] = b
        out['block_order'] = list(order)
    for extra in ('custom_css', 'disabled'):
        if extra in src:
            out[extra] = src[extra]
    out['settings'] = src.get('settings') or {}
    unknown = set(src) - {'key', 'type', 'settings', 'blocks', 'block_order', 'custom_css', 'disabled'}
    if unknown:
        raise Fail(f'{where}: unexpected keys {sorted(unknown)}')
    return out


def build(specs, name, suffix, live_handle, reviews_at):
    tag = '' if suffix is None else '_' + suffix
    main_path = os.path.join(specs, 'product-main', f'main_instance{tag}.json')
    lower_path = os.path.join(specs, 'product-lower', f'instances{tag}.json')
    reviews_path = os.path.join(specs, 'reviews', 'instance.json')
    live_path = os.path.join(specs, 'product-lower', 'content', f'products__{live_handle}__sections.json')

    main = load(main_path)
    if main.get('type') != 'main-product':
        raise Fail(f'{main_path}: type is {main.get("type")!r}, expected main-product')
    lower = load(lower_path)
    if not isinstance(lower, list):
        raise Fail(f'{lower_path}: expected a list of sections')
    reviews = load(reviews_path)

    sections = {'main': section_entry(main, f'{name}:main')}
    order = ['main']
    placeholders = 0
    for i, item in enumerate(lower):
        key = item.get('key')
        where = f'{name}:{lower_path}#{i}'
        if key == REVIEWS_PLACEHOLDER and item.get('type') == 'reviews':
            placeholders += 1
            settings = dict(reviews.get('settings') or {})
            settings.update(item.get('settings') or {})  # per-template overrides
            item = {'type': reviews['type'], 'settings': settings}
            key = REVIEWS_KEY
        if not key or not re.fullmatch(r'[A-Za-z0-9_-]+', key):
            raise Fail(f'{where}: bad section key {key!r}')
        if key in sections:
            raise Fail(f'{where}: duplicate section key {key!r}')
        sections[key] = section_entry(item, f'{name}:{key}')
        order.append(key)
    if placeholders != 1:
        raise Fail(f'{name}: {placeholders} reviews placeholders in {lower_path} (expected 1)')

    # Live order cross-check and the reviews position.
    live = load(live_path).get('order')
    if order != live:
        raise Fail(f'{name}: order differs from the live order in {live_path}:\n  built {order}\n  live  {live}')
    i = order.index(REVIEWS_KEY)
    prev_key, next_key = reviews_at
    if order[i - 1] != prev_key or (order[i + 1] if i + 1 < len(order) else None) != next_key:
        raise Fail(f'{name}: reviews at position {i} between {order[i - 1]!r} and '
                   f'{order[i + 1] if i + 1 < len(order) else None!r}; expected {prev_key!r} / {next_key!r}')
    if len(order) > MAX_SECTIONS:
        raise Fail(f'{name}: {len(order)} sections; Shopify allows {MAX_SECTIONS} per template')
    return {'sections': sections, 'order': order}


def offer_blocks(template):
    main = template['sections']['main']
    return [(bid, b) for bid, b in (main.get('blocks') or {}).items() if b['type'] == 'bundle_offer']


def guard(name, template):
    """Offer rules, CA values, fake review counts. Returns a list of problems."""
    problems = []
    offers = offer_blocks(template)
    if name in OFFER_TEMPLATES:
        if len(offers) != 1:
            problems.append(f'{name}: {len(offers)} bundle_offer blocks (expected 1)')
    elif offers:
        problems.append(f'{name}: has a bundle_offer block; only the device, fire guard and visor pages show one')
    for bid, block in offers:
        s = block['settings']
        if s.get('add_gifts') is not True:
            problems.append(f'{name}: bundle_offer {bid} add_gifts must be true (got {s.get("add_gifts")!r})')
        # Gifts and reward cards add $0.00 gift products (handle ends in -gift, tag nc-free-gift) to the cart.
        for key, value in sorted(s.items()):
            if re.fullmatch(r'(tier_\d_gift_\d|reward_\d)_handle', key) and value and not str(value).endswith('-gift'):
                problems.append(f'{name}: bundle_offer {bid} {key} {value!r} is not a $0 gift product (-gift handle)')
        handles = {h.strip() for h in str(s.get('only_handles') or '').split(',') if h.strip()}
        if name == 'product' and (not handles or not handles <= DEVICE_OFFER_HANDLES):
            problems.append(f'{name}: the device offer must be limited to {sorted(DEVICE_OFFER_HANDLES)} '
                            f'(only_handles {s.get("only_handles")!r})')
        if any('christmas' in h for h in handles):
            problems.append(f'{name}: the Christmas product must not show the offer')

    liquids = [sec['settings'].get('custom_liquid') or '' for sec in template['sections'].values()]
    if name == 'product.visor':
        for rule in VISOR_PAGE_CSS:
            if not any(rule in cl for cl in liquids):
                problems.append(f'{name}: visor page CSS {rule!r} is in none of its sections')
    if name == 'product':
        for key in DEVICE_ONLY_SECTIONS:
            cl = (template['sections'].get(key) or {}).get('settings', {}).get('custom_liquid') or ''
            if not (cl.startswith(DEVICE_ONLY_IF) and cl.rstrip().endswith(DEVICE_ONLY_ELSE)):
                problems.append(f'{name}: {key} must show only on the device and hide itself on other products')

    text = json.dumps(template, ensure_ascii=False)
    for tpl, snippet, _why in US_TEXT_EXCEPTIONS:
        if tpl == name:
            if snippet not in text:
                problems.append(f'{name}: stale US_TEXT_EXCEPTIONS entry {snippet!r}')
            text = text.replace(snippet, '')
    for amount in CA_AMOUNTS:
        for m in re.finditer(r'(?<![\d.,])' + re.escape(amount) + r'(?!\d)', text):
            problems.append(f'{name}: CA amount {amount} in "...{text[max(0, m.start() - 60):m.end() + 20]}..."')
    if name == 'product.fire-guard':
        for value in CA_FIRE_GUARD:
            if value in text:
                problems.append(f'{name}: CA fire guard deal value {value!r}')
    for count in FAKE_COUNTS:
        if count in text:
            problems.append(f'{name}: fake review count {count!r}')
    if re.search(r'Liquid error|\bNaN\b|Infinity', text):
        problems.append(f'{name}: "Liquid error", NaN or Infinity in a value')
    return problems


def suffix_check(built):
    """Every templateSuffix of tomorrow's product payloads names a built template that lists the product."""
    problems, seen = [], []
    by_suffix = {suffix: (name, handles) for name, suffix, _l, handles, _r in TEMPLATES}
    for path in sorted(glob.glob(os.path.join(TOMORROW_PRODUCTS, '*.json'))):
        data = load(path)
        found = []

        def walk(o):
            if isinstance(o, dict):
                if 'templateSuffix' in o:
                    found.append((o.get('handle'), o['templateSuffix']))
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(data)
        meta_handle = (data.get('_meta') or {}).get('handle') if isinstance(data, dict) else None
        for handle, suffix in found:
            handle = handle or meta_handle or os.path.basename(path).split('.')[0]
            suffix = suffix or None
            name, handles = by_suffix.get(suffix, (None, []))
            if name is None or name not in built:
                problems.append(f'{os.path.basename(path)}: templateSuffix {suffix!r} has no template')
            elif handle not in handles:
                problems.append(f'{os.path.basename(path)}: {handle} uses {name}.json, which CONVENTIONS gives to {handles}')
            seen.append((handle, name))
    return problems, seen


def serialize(template):
    return json.dumps(template, indent=2, ensure_ascii=False) + '\n'


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--theme', default=DEFAULT_THEME)
    ap.add_argument('--specs', default=DEFAULT_SPECS)
    ap.add_argument('--check', action='store_true', help='write nothing; exit 1 when a template file differs')
    args = ap.parse_args(argv)

    built, problems = {}, []
    for name, suffix, live_handle, handles, reviews_at in TEMPLATES:
        try:
            built[name] = build(args.specs, name, suffix, live_handle, reviews_at)
        except Fail as error:
            problems.append(str(error))
            continue
        problems += guard(name, built[name])
    suffix_problems, assignments = suffix_check(built)
    problems += suffix_problems
    if problems:
        print('assemble_templates: FAILED, nothing written', file=sys.stderr)
        for p in problems:
            print('  - ' + p, file=sys.stderr)
        return 1

    tdir = os.path.join(args.theme, 'templates')
    stale = []
    for name, suffix, _live, handles, _r in TEMPLATES:
        template = built[name]
        data = serialize(template)
        path = os.path.join(tdir, name + '.json')
        old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
        state = 'unchanged' if old == data else ('would change' if args.check else 'written')
        if old != data:
            stale.append(name)
            if not args.check:
                with open(path, 'w', encoding='utf-8', newline='\n') as fh:
                    fh.write(data)
        main = template['sections']['main']
        offers = offer_blocks(template)
        offer = 'offer: ' + (', '.join(f'{b["settings"].get("heading")!r} only_handles={b["settings"].get("only_handles")!r} '
                                       f'add_gifts={b["settings"].get("add_gifts")}' for _bid, b in offers) or 'none')
        print(f'{name}.json  {len(template["order"])} sections, main {len(main.get("block_order") or [])} blocks, '
              f'{len(data.encode("utf-8"))} bytes  [{state}]')
        print(f'  products: {", ".join(handles)}')
        print(f'  {offer}')
        print(f'  order: {", ".join(template["order"])}')
    print(f'templateSuffix check: {len(assignments)} product payloads in {TOMORROW_PRODUCTS}, all assigned to built templates')
    if args.check and stale:
        print(f'out of date: {", ".join(stale)}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
