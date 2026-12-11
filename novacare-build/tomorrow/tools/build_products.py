"""Build products/<handle>.json (productSet inputs) for the 12 non-main live products and
products/novacare-anti-choking-device.update.json for the existing Nova main product.

Prices: Nova sells in USD, so every price comes from the US-market captures (US_PRICES below, with the evidence
per value). The crawl (src/json/product_*.js.json) was served the CA market (CAD price list): it is used for
everything except prices and compare-at prices."""
import sys, re, json, os, glob
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib
from bs4 import BeautifulSoup

# ---- US market prices (USD) --------------------------------------------------------------------------------------
# Evidence files (all US market, captured 2026-12-10; paths relative to the build scratchpad
# /tmp/claude-0/s/025389632190/scratchpad):
EV_CARDS = ('build/specs/other-pages/data/collections-all_desktop.json and search_desktop.json (US market product '
            'cards; the device card reads $59.99)')
EV_MAIN = ('build/specs/product-main/data/main_desktop.json (market US, USD, rate 1.0) and info_desktop.txt '
           '(device offer)')
EV_OTHERS = 'build/specs/product-main/data/others_desktop.json (US market product pages)'
EV_FG_SHOT = 'build/specs/product-main/shots/other_novacare-fire-guard_desktop.png and _mobile.png (US deal)'
VISOR = 'novacare-2-in-1-day-night-anti-glare-visor'
VISOR_2 = '2 Visors (Most Popular – driver + passenger)'
VISOR_3 = '3 Visors (Best Value – one for every car)'
NO_CMP = ('compareAtPrice null: no compare-at price is shown for this product in the US captures. A stored '
          'compare-at <= price would display the same; S3 compares with the source Products answer.')


def src_ph(field, handle, short):
    """Value placeholder: filled in S3 from the SOURCE store's Products answer (resolve.py refuses to print while
    it is left)."""
    return '<<SOURCE:%s:%s:%s>>' % (field, handle, short)


# handle -> [(variant title as on live, price, compareAtPrice, [evidence / notes]), ...] in variant order
US_PRICES = {
    'adult-mask-child-mask': [('Default Title', '18.00', None, [
        EV_CARDS + ': "Adult Mask + Child Mask" $18.00', EV_OTHERS + ': "Regular price $18.00"', NO_CMP])],
    'christmas-gift-service-🎁': [('Default Title', '6.99', None, [
        EV_CARDS + ': "Christmas Gift Service 🎁" $6.99', NO_CMP])],
    'express-shipping-protection': [('Default Title', '3.99', None, [
        EV_CARDS + ': "Express Shipping Protection" $3.99', EV_MAIN + ': device offer upsell "$3.99"',
        EV_FG_SHOT + ': fire guard upsell "$3.99"', NO_CMP])],
    'free-2-years-warranty': [('Default Title', '49.99', None, [
        EV_CARDS + ': "Lifetime Warranty" $49.99', EV_MAIN + ': reward tile "FREE $49.99"',
        EV_FG_SHOT + ': reward tile "FREE $49.99"', NO_CMP])],
    VISOR: [
        ('1 Visor', '36.99', None, [
            EV_OTHERS + ': "Regular price $36.99" (no struck-through price) and offer bar "1 Visor ... $36.99"',
            EV_CARDS + ': "From $36.99"',
            'compareAtPrice null: UNVERIFIED stored value. The US page shows no compare-at; the CA price list stores '
            'a compare-at equal to the price. Any stored value <= $36.99 displays the same and gives the same offer '
            'math (struck-through 2 x / 3 x $36.99 = $73.98 / $110.97).']),
        (VISOR_2, src_ph('price', VISOR, '2 Visors'), src_ph('compareAtPrice', VISOR, '2 Visors'), [
            'UNVERIFIED: the US price and compare-at of this variant were not captured (the US page shows the variant '
            'title in the sticky dropdown only; the crawl JSON carries CA prices). Fill both placeholders from the '
            'SOURCE store\'s Products answer in S3 (ids.json; JSON null = no compare-at).',
            'Facts that the source value must satisfy (US captures): "From $36.99" (the lowest variant price is '
            '$36.99) and the /collections/all price filter tops out at $89.99 (' + EV_CARDS + ').']),
        (VISOR_3, src_ph('price', VISOR, '3 Visors'), src_ph('compareAtPrice', VISOR, '3 Visors'), [
            'UNVERIFIED: as for "2 Visors": fill price and compare-at from the SOURCE store\'s Products answer in S3.']),
    ],
    'novacare-emergency-access-pouch': [('Default Title', '9.99', None, [
        EV_CARDS + ': "NovaCare Emergency Access Pouch" $9.99', EV_MAIN + ': device offer upsell "$9.99"', NO_CMP])],
    'novacare-emergency-fire-blanket': [('Default Title', '19.99', None, [
        EV_CARDS + ': "NovaCare™ Emergency Fire Blanket" $19.99', NO_CMP])],
    'novacare-family-hero-kit': [('Default Title', '89.99', '152.95', [
        EV_CARDS + ': "NovaCare™ Family Hero Kit" $89.99 with struck-through $152.95'])],
    'novacare-fire-guard': [('Default Title', '37.99', None, [
        EV_CARDS + ': "NovaCare™ Fire Guard — Self-Activating Fire Extinguisher" $37.99',
        EV_OTHERS + ': offer bar "Buy 1 ... $37.99"', EV_FG_SHOT + ': "Buy 1 $37.99"', NO_CMP])],
    'novacare-first-aid-kit': [('Default Title', '24.99', None, [
        EV_CARDS + ': "NovaCare™ 74-in-1 First Aid Kit" $24.99', NO_CMP])],
    'universal-guide-tube': [('Default Title', '12.00', None, [
        EV_CARDS + ': "Universal Guide Tube" $12.00', NO_CMP])],
    'xl-mask-extended-coverage': [('Default Title', '19.99', None, [
        EV_CARDS + ': "NovaCare™ XL Mask — Extended Coverage" $19.99', NO_CMP])],
}
MAIN_US_PRICE = ('59.99', [EV_MAIN + ': offer bar "Buy 1 $59.99"', EV_CARDS + ': "NovaCare™ One-Button '
                           'Anti-Choking Device" $59.99 (no compare-at)',
                           'build/specs/product-main/data/nova_product.js.json: Nova\'s first variant "1PCS" is '
                           'already 5999 cents (no compare-at)'])
VISOR_THEME_NOTE = [
    'Live: "1 Visor / 2 Visors ... / 3 Visors ..." are REAL variants (crawl: option "Bundle", 3 variants, SKUs '
    'NC-VISOR-1/2/3, each with its own price and compare-at; the US card reads "From $36.99", i.e. the prices vary). '
    'The offer bars are Kaching tiers on top of them: each bar adds the "1 Visor" variant x 1 / 2 / 3 '
    '(src/apps/offers/rebuild_config.json cart_observed_ca: variant 68104098578665 in every bar).',
    'Theme (build/specs/product-main/main_instance_visor.json, template product.visor.json): offer "Match tiers to '
    'variants" on (tier N = variant N in the sticky-bar dropdown, labels = variant titles), tiers priced on the '
    'FIRST variant: fixed totals $36.99 / $59.99 / $74.99, struck-through 2 x / 3 x the first variant\'s price. '
    'So Nova keeps the 3 variants in this order with these exact titles, and "1 Visor" at $36.99 with no compare-at '
    'above the price. The cart always gets "1 Visor" x tier quantity; discounts D6a/D6b make it $59.99 / $74.99.',
    'Choosing "2 Visors ..." or "3 Visors ..." in the sticky dropdown makes the price block show THAT variant\'s own '
    'price and compare-at (assets/product-form.js), while the cart still gets "1 Visor" x 2 / x 3. Their prices '
    'therefore come from the source (S3). If they differ from the bar totals ($59.99 / $74.99), tell the theme '
    'team (it can hide the dropdown or set its labels).',
]

TEMPLATE = {  # from CONVENTIONS.md "Template names"
    'christmas-gift-service-🎁': None,
    'adult-mask-child-mask': 'accessory', 'universal-guide-tube': 'accessory',
    'express-shipping-protection': 'accessory', 'free-2-years-warranty': 'accessory',
    'novacare-fire-guard': 'fire-guard', 'novacare-family-hero-kit': 'family-hero-kit',
    'novacare-emergency-access-pouch': 'pouch', 'novacare-emergency-fire-blanket': 'fire-blanket',
    'novacare-first-aid-kit': 'first-aid-kit', 'xl-mask-extended-coverage': 'xl-mask',
    'novacare-2-in-1-day-night-anti-glare-visor': 'visor',
}
HTML_FILE = {'christmas-gift-service-🎁': 'products__christmas-gift-service-_F0_9F_8E_81.html'}


def kaching_variant_data():
    """variant id -> {inventoryPolicy, inventoryManagement} from the Kaching captures (public storefront data)."""
    out = {}
    for f in glob.glob(lib.SRC + '/apps/offers/*.json'):
        try:
            d = lib.load_json(f)
        except Exception:
            continue
        if not isinstance(d, dict):
            continue
        for kp in d.get('kaching_products') or []:
            p = kp.get('product') or {}
            for v in p.get('variants') or []:
                out[v['id']] = {'inventoryPolicy': v.get('inventoryPolicy'),
                                'inventoryManagement': v.get('inventoryManagement')}
    return out


def page_seo(handle):
    fn = HTML_FILE.get(handle, 'products__%s.html' % handle)
    raw = open(lib.SRC + '/html/' + fn, encoding='utf-8').read()
    soup = BeautifulSoup(raw, 'lxml')
    title = soup.title.get_text() if soup.title else ''
    md = soup.find('meta', attrs={'name': 'description'})
    return fn, lib.seo_title_from_title_tag(title), (md.get('content') if md else None), lib.norm_ws(title)


def media_items(d, maps):
    items, unmapped = [], []
    for m in d['media']:
        alt = m.get('alt')
        if m['media_type'] == 'image':
            src = m['src']
            fname = src.split('?')[0].rsplit('/', 1)[1]
            hit = maps.nova_image(fname)
            if not hit:
                unmapped.append(src)
                items.append({'position': m['position'], 'type': 'IMAGE', 'live_url': src, 'live_filename': fname,
                              'nova_filename': None, 'nova_url': None, 'nova_file_id': None, 'alt': alt})
                continue
            items.append({'position': m['position'], 'type': 'IMAGE', 'live_url': src, 'live_filename': fname,
                          'nova_filename': hit[0], 'nova_url': hit[1], 'nova_file_id': hit[2], 'alt': alt,
                          'live_media_id': m.get('id')})
        elif m['media_type'] == 'video':
            vid = None
            for s in m.get('sources') or []:
                mm = re.search(r'/videos/c/vp/([0-9a-f]{32})/', s.get('url', ''))
                if mm:
                    vid = mm.group(1)
                    break
            v = maps.video_by_live_id.get(vid) if vid else None
            if not v:
                unmapped.append('video:%s' % vid)
            items.append({'position': m['position'], 'type': 'VIDEO', 'live_video_id': vid,
                          'live_preview': (m.get('preview_image') or {}).get('src'),
                          'nova_filename': v and v.get('filename'), 'nova_file_id': v and v.get('id'),
                          'nova_original_url': v and v.get('original_url'),
                          'nova_preview_url': v and v.get('preview_url'), 'alt': alt,
                          'live_media_id': m.get('id')})
        else:
            unmapped.append('%s:%s' % (m['media_type'], m.get('id')))
    return items, unmapped


def media_block(items, product_ref):
    attach = []
    for it in items:
        if not it.get('nova_file_id'):
            continue
        e = {'id': it['nova_file_id'], 'referencesToAdd': [product_ref]}
        if it.get('alt'):
            e['alt'] = it['alt']  # live alt text (live alt is null for the others -> Nova alt left as is)
        attach.append(e)
    moves = [{'id': it['nova_file_id'], 'newPosition': str(i)} for i, it in enumerate(items) if it.get('nova_file_id')]
    files_alt = []
    for it in items:
        if it['type'] == 'IMAGE' and it.get('nova_url'):
            files_alt.append({'originalSource': it['nova_url'], 'alt': it['alt'] or '', 'contentType': 'IMAGE'})
        elif it['type'] == 'VIDEO' and it.get('nova_original_url'):
            files_alt.append({'originalSource': it['nova_original_url'], 'alt': it['alt'] or '', 'contentType': 'VIDEO'})
    blk = {
        'count': len(items),
        'order_note': 'Live media order. Attach in this order, then verify with the product media query and, if the '
                      'order differs, run productReorderMedia with moves [{id, newPosition}] (0-based).',
        'items': items,
        'preferred_attach_existing': {
            'mutation': 'fileUpdate',
            'variables': {'files': attach},
            'why': 'Nova already holds these files (uploaded earlier); attaching them avoids duplicate files.'},
        'reorder_if_needed': {
            'mutation': 'productReorderMedia',
            'variables': {'id': product_ref, 'moves': moves},
            'why': 'Only if the media order read back differs from the live order. Media ids on the product are the '
                   'file ids for files attached via fileUpdate (verify). newPosition is 0-based.'},
        'files_alternative_for_productSet': files_alt,
        'files_alternative_note': 'Fallback only (creates NEW duplicate files in Nova): add as input.files to the '
                                  'productSet input (FileSetInput: originalSource, alt, contentType).',
    }
    return blk


def us_prices(d, handle):
    """US price rows for the crawl's variants (same titles, same order) or stop: CA prices must never be used."""
    rows = US_PRICES.get(handle)
    titles = [v['title'] for v in d['variants']]
    if not rows or [r[0] for r in rows] != titles:
        raise SystemExit('US_PRICES has no matching rows for %s (variants %s): add them with their evidence '
                         'before rebuilding.' % (handle, titles))
    return rows


def price_meta(rows):
    unverified = [r[0] for r in rows if any(str(x).startswith('<<SOURCE:') for x in (r[1], r[2]))]
    return {
        'market': 'US (USD). Nova sells in USD.',
        'not_used': 'The crawl JSON (src/json/product_<handle>.js.json) was served the CA market (CAD price list); '
                    'its prices are not used anywhere in this file.',
        'variants': [{'title': t, 'price': p, 'compareAtPrice': c, 'evidence': ev} for t, p, c, ev in rows],
        'UNVERIFIED': (['%s: price and compareAtPrice not captured in the US market -> <<SOURCE:...>> placeholders, '
                        'filled in S3 from the source Products answer' % t for t in unverified]),
        'check_in_S3': 'Compare every price and compareAtPrice with the SOURCE store\'s Products answer (S2). The '
                       'source admin values are the US base prices; if one differs, the source wins: fix US_PRICES '
                       'in tools/build_products.py, rebuild, and tell the theme team if an offer total changes.',
    }


def build_variants(d, kv, handle):
    opts = d['options']
    product_options = [{'name': o['name'], 'position': o['position'], 'values': [{'name': v} for v in o['values']]}
                       for o in opts]
    variants, inferred = [], []
    rows = us_prices(d, handle)
    for i, v in enumerate(d['variants'], 1):
        k = kv.get(v['id'], {})
        pol = (k.get('inventoryPolicy') or '').upper() or None
        ov = [{'optionName': opts[j]['name'], 'name': val} for j, val in enumerate(v['options'])]
        inv = {'tracked': False, 'requiresShipping': bool(v['requires_shipping'])}
        if v.get('sku'):
            inv['sku'] = v['sku']
        if v.get('weight'):
            inv['measurement'] = {'weight': {'unit': 'GRAMS', 'value': v['weight']}}
        var = {'optionValues': ov, 'position': i, 'price': rows[i - 1][1], 'compareAtPrice': rows[i - 1][2]}
        var['taxable'] = bool(v['taxable'])
        var['inventoryPolicy'] = pol or 'DENY'
        if v.get('barcode'):
            var['barcode'] = v['barcode']
        var['inventoryItem'] = inv
        variants.append(var)
        if not pol:
            inferred.append('variant %s inventoryPolicy: not captured -> DENY (Shopify default) [GUESS]' % v['title'])
        else:
            inferred.append('variant %s inventoryPolicy %s: from Kaching storefront capture (public data)' % (v['title'], pol))
    inferred.append('inventoryItem.tracked=false: live variant JSON has inventory_management=null (not tracked) [inferred]')
    inferred.append('requiresShipping/taxable/sku/weight: from live /products/<handle>.js variant fields')
    inferred.append('price/compareAtPrice: US market captures, see _meta.prices (the crawl\'s CA prices are not used)')
    inferred.append('inventoryQuantities omitted: inventory is not tracked live; Kaching shows a capped placeholder 100')
    return product_options, variants, inferred, rows


def main():
    maps = lib.Maps()
    rm = lib.Remapper(maps)
    kv = kaching_variant_data()
    summary = []
    for f in sorted(glob.glob(lib.SRC + '/json/product_*.js.json')):
        d = lib.load_json(f)
        h = d['handle']
        desc, rep = rm.remap_html(d['description'])
        fn, seo_t, seo_d, raw_title = page_seo(h)
        if seo_d is not None:
            seo_d2, rep2 = rm.remap_html(seo_d)
        else:
            seo_d2, rep2 = None, {}
        items, unmapped = media_items(d, maps)
        desc_text = lib.text_of_html(d['description'])
        seo_desc_kind = ('auto' if seo_d is not None and (desc_text.startswith(lib.norm_ws(seo_d)) or
                                                          lib.text_of_html_spaced(d['description']).startswith(lib.norm_ws(seo_d)))
                         else 'custom')
        if h == lib.MAIN_LIVE_HANDLE:
            build_main_update(d, desc, rep, fn, seo_t, seo_d2, seo_desc_kind, items, unmapped, kv)
            summary.append((h, 'main-update', len(items), unmapped))
            continue
        product_ref = '<<GID:product:%s>>' % h
        opts, variants, inferred, price_rows = build_variants(d, kv, h)
        tmpl = TEMPLATE[h]
        inp = {
            'title': d['title'],
            'handle': h,
            'descriptionHtml': desc,
            'vendor': d['vendor'],
            'productType': d['type'] or '',
            'tags': d['tags'],
            'status': 'ACTIVE',
            'templateSuffix': tmpl,
            'seo': {'title': seo_t, 'description': seo_d2},
            'productOptions': opts,
            'variants': variants,
        }
        notes = []
        if seo_desc_kind == 'auto':
            notes.append('seo.description: the live meta description is Shopify\'s automatic fallback (description '
                         'text%s). Kept explicit so Nova renders the same; you may drop seo.description to let Nova '
                         'generate it from the description instead.' %
                         (', cut at 320 chars' if len(seo_d or '') >= 320 else ''))
        else:
            notes.append('seo.description: custom live value (differs from the description text).')
        if seo_t != d['title']:
            notes.append('seo.title: custom live <title> "%s" (product title is "%s").' % (seo_t, d['title']))
        else:
            notes.append('seo.title: live <title> "%s" minus the theme suffix " – NovaCare" (= product title).' % raw_title)
        if h == 'christmas-gift-service-🎁':
            notes.append('Handle contains an emoji (live URL /products/christmas-gift-service-%F0%9F%8E%81). After '
                         'productSet, read back product.handle: if Shopify normalised it (e.g. to '
                         'christmas-gift-service), add a redirect from the emoji path (see redirects.json, conditional '
                         'entry) and tell the theme team.')
        if rep['links_rewritten'] or rep['internal_targets']:
            notes.append('Internal links in description: %s' % sorted(set(rep['internal_targets'])))
        if '/products/novacare-family-safety-kit' in desc:
            notes.append('Description links to /products/novacare-family-safety-kit which does not exist on live '
                         '(old handle of the Family Hero Kit, presumably auto-redirected there). Kept verbatim; '
                         'redirects.json adds /products/novacare-family-safety-kit -> /products/novacare-family-hero-kit.')
        if 'support@novacareus.com' in desc:
            notes.append('Keeps the e-mail support@novacareus.com unchanged (by convention).')
        if h == VISOR:
            notes.extend(VISOR_THEME_NOTE)
        out = {
            '_meta': {
                'handle': h,
                'live_url': 'https://novacareus.com/products/%s' % h,
                'live_product_id': d['id'],
                'live_published_at': d.get('published_at'),
                'sources': ['src/json/product_%s.js.json (everything except prices)' % h, 'src/html/%s' % fn,
                            'src/apps/offers/*.json (inventoryPolicy per variant)',
                            'US price captures: see prices.variants[].evidence'],
                'api_version': lib.API_VERSION,
                'shapes': lib.SHAPES_NOTE,
                'template': 'product.%s.json' % tmpl if tmpl else 'product.json (default; templateSuffix null)',
                'prices': price_meta(price_rows),
                'inferred_or_guessed': inferred,
                'not_available_publicly': ['metafields', 'collections membership', 'product category (taxonomy)',
                                           'cost per item', 'HS codes', 'inventory quantities',
                                           '-> copy from the SOURCE store tomorrow (Products query in PLAN.md step S2)'],
                'notes': notes,
                'remap_report': {'images': rep['images'], 'domain_text_replaced': rep['domain_text_replaced'],
                                 'links_rewritten': rep['links_rewritten'], 'unmapped': rep['unmapped']},
            },
            'mutation': 'productSet',
            'variables': {'synchronous': True, 'input': inp},
            'media': media_block(items, product_ref),
            'publish': {
                'mutation': 'publishablePublish',
                'variables': {'id': product_ref, 'input': [{'publicationId': '<<GID:publication:online-store>>'}]},
                'why': 'productSet does not publish to sales channels; without this the product 404s on the storefront. '
                       'Add every other publication the source product is published to (Shop, Google, ...).'},
        }
        lib.write_json(lib.OUT + '/products/%s.json' % h, out)
        summary.append((h, tmpl, len(items), unmapped))
    for s in summary:
        print(s)


def build_main_update(d, desc, rep, fn, seo_t, seo_d, seo_kind, items, unmapped, kv):
    ref = '<<GID:product:%s>>' % lib.MAIN_NOVA_HANDLE
    v = d['variants'][0]
    out = {
        '_meta': {
            'what': 'Update of the EXISTING Nova product (supplier import) to the live content. Nova handle: %s; '
                    'live handle: %s. Its id is not known today: run lookup.query first and substitute '
                    '<<GID:product:%s>> and <<GID:variant:%s:first>> (the FIRST variant, position 1 = "1PCS").'
                    % (lib.MAIN_NOVA_HANDLE, lib.MAIN_LIVE_HANDLE, lib.MAIN_NOVA_HANDLE, lib.MAIN_NOVA_HANDLE),
            'live_url': 'https://novacareus.com/products/%s' % lib.MAIN_LIVE_HANDLE,
            'live_product_id': d['id'],
            'sources': ['src/json/product_%s.js.json' % lib.MAIN_LIVE_HANDLE, 'src/html/%s' % fn],
            'api_version': lib.API_VERSION,
            'shapes': lib.SHAPES_NOTE,
            'template': 'product.json (default) -> templateSuffix null',
            'price_rule': 'Set ONLY the first variant price to %s, the live US price (the bundle offer = first variant '
                          'x quantity: 1 = $59.99, 2 = $119.98, 4 = $239.96; the gifts are made free by the automatic '
                          'discounts in discounts/). Nova\'s first variant "1PCS" already shows $59.99 '
                          '(nova_product.js.json), so step 2 only confirms it: skip it if the lookup returns price '
                          '59.99. Do NOT touch the supplier\'s other variants (2PCS / 3PCS), options, SKUs or '
                          'inventory.' % MAIN_US_PRICE[0],
            'price_evidence': MAIN_US_PRICE[1],
            'live_first_variant_reference': {
                'price (US market)': MAIN_US_PRICE[0], 'compareAtPrice (US market)': None, 'sku': v.get('sku'),
                'taxable': v['taxable'], 'requiresShipping': v['requires_shipping'], 'weight_grams': v.get('weight'),
                'inventoryPolicy (live)': (kv.get(v['id'], {}).get('inventoryPolicy') or '').upper() or None,
                'inventory tracked (live)': False,
                'note': 'The crawl JSON carries the CA-market price; it is not used.'},
            'optional_after_review': [
                'compareAtPrice: live has none (null). If Nova\'s first variant has a supplier compare-at price the '
                'theme will show a sale badge/strike-through the live site does not show -> set compareAtPrice null '
                'on the FIRST variant only if the merchant agrees.',
                'weight: live variant weighs 1000 g; if Nova\'s first variant weight differs and shipping rates are '
                'weight based, align it (inventoryItem.measurement.weight).',
                'vendor: live vendor is "My Store" (Shopify placeholder) -> leave Nova\'s vendor as is unless asked.',
                'supplier media: after the 13 live media are attached and ordered first, detach the supplier images '
                '(fileUpdate referencesToRemove: [productId]) only with the merchant\'s OK; check none of them is a '
                'variant image first.'],
            'seo_note': ('seo.description is Shopify\'s automatic fallback on live (= description text); kept explicit.'
                         if seo_kind == 'auto' else 'seo.description is a custom live value.'),
            'remap_report': {'images': rep['images'], 'domain_text_replaced': rep['domain_text_replaced'],
                             'unmapped': rep['unmapped']},
            'unmapped_media': unmapped,
        },
        'lookup': {
            'query': 'query NovaMainProduct { products(first: 1, query: "handle:%s") { nodes { id title handle '
                     'status vendor templateSuffix seo { title description } options { id name optionValues { id name } } '
                     'variants(first: 20) { nodes { id title position price compareAtPrice sku taxable inventoryPolicy '
                     'availableForSale inventoryQuantity '
                     'selectedOptions { name value } inventoryItem { id tracked requiresShipping measurement { weight '
                     '{ unit value } } } } } media(first: 50) { nodes { id alt mediaContentType status } } '
                     'resourcePublicationsV2(first: 10) { nodes { publication { id name } isPublished } } } } }' % lib.MAIN_NOVA_HANDLE,
            'pick': 'product id -> <<GID:product:%s>>; variant with position 1 -> <<GID:variant:%s:first>>'
                    % (lib.MAIN_NOVA_HANDLE, lib.MAIN_NOVA_HANDLE),
            'check': 'The variant with position 1 ("1PCS") must have availableForSale true. The theme\'s bundle offer '
                     'adds product.first_available_variant x tier quantity: if "1PCS" is not available (tracked stock '
                     '0 with inventoryPolicy DENY), the offer adds the next available variant ("2PCS") at its own '
                     'price per unit and every tier total is wrong. Then stop and ask the merchant (stock, or '
                     'inventoryPolicy CONTINUE as on live: _meta.live_first_variant_reference) before going on. '
                     'Nova\'s "1PCS" was available in the capture of 2026-12-10 (scratchpad '
                     'build/specs/product-main/data/nova_product.js.json).',
        },
        'steps': [
            {'step': 1, 'name': 'Update title, description, SEO, template',
             'mutation': 'productUpdate',
             'variables': {'product': {'id': ref, 'title': 'NovaCare™ One-Button Anti-Choking Device',
                                       'descriptionHtml': desc,
                                       'seo': {'title': seo_t, 'description': seo_d},
                                       'templateSuffix': None}}},
            {'step': 2, 'name': 'First variant price %s (US; other variants untouched)' % MAIN_US_PRICE[0],
             'mutation': 'productVariantsBulkUpdate',
             'variables': {'productId': ref,
                           'variants': [{'id': '<<GID:variant:%s:first>>' % lib.MAIN_NOVA_HANDLE,
                                         'price': MAIN_US_PRICE[0]}]},
             'note': 'Only confirms the price: Nova\'s "1PCS" is already 59.99 (nova_product.js.json). Skip the call '
                     'if the lookup returns price 59.99 and compareAtPrice null on the first variant.'},
            {'step': 3, 'name': 'Attach the 13 live media (12 images + 1 video) from Nova Files, in live order',
             'mutation': 'fileUpdate',
             'variables': {'files': [dict({'id': it['nova_file_id'], 'referencesToAdd': [ref]}, **({'alt': it['alt']} if it.get('alt') else {}))
                                     for it in items if it.get('nova_file_id')]}},
            {'step': 4, 'name': 'Put the live media first, in live order (after reading media ids back)',
             'mutation': 'productReorderMedia',
             'variables': {'id': ref, 'moves': [{'id': it['nova_file_id'], 'newPosition': str(i)}
                                                for i, it in enumerate(items) if it.get('nova_file_id')]},
             'note': 'Moves the 13 live media to positions 0-12 (before any supplier media). Media ids on the product '
                     'are the file ids for MediaImage/Video files attached via fileUpdate - verify with the lookup '
                     'query and swap in the ids read back if they differ. newPosition is 0-based (UnsignedInt64 as string).'},
        ],
        'media': media_block(items, ref),
    }
    lib.write_json(lib.OUT + '/products/%s.update.json' % lib.MAIN_NOVA_HANDLE, out)


if __name__ == '__main__':
    main()
