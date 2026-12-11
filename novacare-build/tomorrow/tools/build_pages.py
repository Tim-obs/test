"""Build pages/<handle>.json (pageCreate inputs) from the crawled live pages + pages/track-order.json."""
import sys, re, os, glob, json
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib
from htmlslice import inner_html_spans, has_class
from bs4 import BeautifulSoup

SKIP = {
    'does-not-exist-404': 'crawler probe URL (404), not a page',
    'data-sharing-opt-out': 'Shopify built-in "Your Privacy Choices" page (privacy-banner data-sale-opt-out script); '
                            'Nova gets it from Settings > Customer privacy, do not create it by hand',
}


def in_main(anc):
    return any((a.get('id') or '').startswith('shopify-section-') and '__main' in (a.get('id') or '') for t, a in anc)


def find_forms(body):
    """Forms / scripted submissions in the page body (data only)."""
    out = []
    soup = BeautifulSoup(body, 'lxml')
    for f in soup.find_all('form'):
        names = [i.get('name') for i in f.find_all(['input', 'select', 'textarea']) if i.get('name')]
        out.append({'kind': '<form>', 'action': f.get('action'), 'method': (f.get('method') or 'GET').upper(),
                    'target': f.get('target'), 'field_names': names})
    for sc in soup.find_all('script'):
        txt = sc.string or sc.get_text() or ''
        for m in re.finditer(r'fetch\(\s*([A-Za-z_][\w.]*|["\'][^"\']+["\'])', txt):
            arg = m.group(1).strip('"\'')
            const = re.search(r'\b' + re.escape(arg) + r'\s*=\s*["\']([^"\']+)["\']', txt)
            ep = {'kind': 'script fetch()', 'endpoint': const.group(1) if const else arg}
            if not const and not arg.startswith(('http', '/')):
                ep['note'] = 'URL comes from a variable (loop over the geo-IP lookup URLs listed below)'
            out.append(ep)
        for m in re.finditer(r'https?://[^\s"\'<>)]+', txt):
            if m.group(0).rstrip('/') in ('https://schema.org', 'http://schema.org'):
                continue  # JSON-LD vocabulary, not an endpoint
            ep = {'kind': 'script URL', 'url': m.group(0)}
            if re.search(r'your-[a-z]+-store\.com', m.group(0)):
                ep['note'] = 'placeholder domain in the merchant script (also broken on live)'
            out.append(ep)
    return out


def main():
    maps = lib.Maps()
    rm = lib.Remapper(maps)
    index = lib.load_json(lib.SRC + '/json/crawl_index.json')
    results = []
    for f in sorted(glob.glob(lib.SRC + '/html/pages__*.html')):
        handle = os.path.basename(f)[len('pages__'):-len('.html')]
        if handle in SKIP:
            results.append((handle, 'SKIPPED: ' + SKIP[handle]))
            continue
        raw = open(f, encoding='utf-8').read()
        soup = BeautifulSoup(raw, 'lxml')
        h1 = soup.select_one('h1.main-page-title')
        title = lib.norm_ws(h1.get_text()) if h1 else None
        spans = inner_html_spans(raw, lambda t, a, anc: t == 'div' and has_class(a, 'rte') and in_main(anc))
        assert len(spans) == 1, (handle, spans)
        live_body = raw[spans[0][0]:spans[0][1]].strip()
        body, rep = rm.remap_html(live_body)
        # SEO (pages keep SEO in metafields global.title_tag / global.description_tag)
        ttag = lib.seo_title_from_title_tag(soup.title.get_text()) if soup.title else None
        md = soup.find('meta', attrs={'name': 'description'})
        md = md.get('content') if md else None
        btxt, btxt2 = lib.text_of_html_spaced(live_body), lib.text_of_html(live_body)
        nmd = lib.norm_ws(md)
        auto_desc = bool(md) and (btxt.startswith(nmd) or btxt2.startswith(nmd) or
                                  btxt2.replace('&', '&amp;').startswith(nmd))
        metafields, seo_notes = [], []
        if ttag and ttag != title:
            metafields.append({'namespace': 'global', 'key': 'title_tag', 'type': 'single_line_text_field', 'value': ttag})
            seo_notes.append('custom SEO title on live: "%s"' % ttag)
        if md and not auto_desc:
            v, _ = rm.remap_html(md)
            metafields.append({'namespace': 'global', 'key': 'description_tag', 'type': 'multi_line_text_field', 'value': v})
            seo_notes.append('custom meta description on live')
        if not metafields:
            seo_notes.append('live SEO title/description are Shopify defaults (page title / content excerpt) -> nothing to set')
        forms = find_forms(live_body)
        has_form = any(x['kind'] == '<form>' for x in forms)
        tmpl = None
        tmpl_note = 'page.json (default, renders page.content)'
        if handle == 'contact-us':
            if has_form:
                tmpl_note = 'contact-us content already has its own <form> -> default page.json'
            else:
                tmpl = 'contact'
                tmpl_note = ('page.contact.json: the content has NO <form> (only mailto: links), so per the brief it gets '
                             'the contact template. NOTE: on live this page uses the DEFAULT page template (same template '
                             'id as about-us) and shows no form; page.contact adds Nova\'s native contact form below the '
                             'mailto content. Use templateSuffix null instead if the page must look exactly like live.')
        notes = []
        if re.search(r'\.main-page-title|\.page-title', live_body):
            notes.append('Content hides the theme page title with CSS ".main-page-title, .page-title { display:none }" '
                         '(Shrine/Dawn class names). The Nova theme must use one of these classes on the page <h1> '
                         '(or hide it otherwise) for this page to look like live.')
        if '<script' in live_body.lower():
            notes.append('Content contains <script> tags (merchant content). Check after pageCreate that the body was '
                         'stored unchanged (body read-back) - if Shopify strips scripts the interactive parts stop working.')
        nc_classes = sorted(set(c for c in re.findall(r'class\s*=\s*["\']([^"\']+)["\']', live_body) for c in c.split()
                                if c.startswith('nc-')))
        nc_sel = sorted(set(re.findall(r'\.(nc-[\w-]+)', live_body)))
        if nc_classes or nc_sel:
            notes.append('Merchant CSS in the content uses the "nc-" prefix (%d classes, e.g. %s) - the new theme uses the '
                         'same prefix: the theme team must avoid these exact class names or the page CSS will leak '
                         'into theme sections on this page.' % (len(set(nc_classes) | set(nc_sel)),
                                                                ', '.join(sorted(set(nc_classes) | set(nc_sel))[:8])))
        out = {
            '_meta': {
                'handle': handle,
                'live_url': index.get('/pages/' + handle, {}).get('final_url', 'https://novacareus.com/pages/' + handle),
                'source': 'src/html/pages__%s.html -> inner HTML of div.rte inside the main section (page.content), '
                          'theme wrapper and <h1> title excluded' % handle,
                'api_version': lib.API_VERSION,
                'shapes': lib.SHAPES_NOTE,
                'template': tmpl_note,
                'seo': seo_notes,
                'forms_and_endpoints': forms,
                'notes': notes,
                'remap_report': {'images': rep['images'], 'videos': rep['videos'],
                                 'links_made_relative': rep['links_made_relative'],
                                 'links_rewritten': rep['links_rewritten'],
                                 'domain_text_replaced': rep['domain_text_replaced'],
                                 'internal_link_targets': sorted(set(rep['internal_targets'])),
                                 'unmapped': rep['unmapped']},
            },
            'mutation': 'pageCreate',
            'variables': {'page': {'title': title, 'handle': handle, 'body': body, 'isPublished': True,
                                   'templateSuffix': tmpl}},
        }
        if metafields:
            out['variables']['page']['metafields'] = metafields
        lib.write_json(lib.OUT + '/pages/%s.json' % handle, out)
        results.append((handle, title, tmpl, len(body), rep['images'], rep['domain_text_replaced'], rep['unmapped'],
                        [x.get('action') or x.get('endpoint') or x.get('url') for x in forms][:12], seo_notes))
    # new native order-tracking page
    lib.write_json(lib.OUT + '/pages/track-order.json', {
        '_meta': {
            'handle': 'track-order',
            'what': 'NEW page (not on live): native order-tracking page that replaces the live Synctrack app page '
                    '/apps/track-my-order. Rendered by templates/page.track-order.json in the new theme.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'notes': ['Body intentionally empty - the template renders the tracking UI.',
                      'Menus point "Order Tracking" here; redirects.json sends /apps/track-my-order here.'],
        },
        'mutation': 'pageCreate',
        'variables': {'page': {'title': 'Order Tracking', 'handle': 'track-order', 'body': '', 'isPublished': True,
                               'templateSuffix': 'track-order'}},
    })
    for r in results:
        print(r)


if __name__ == '__main__':
    main()
