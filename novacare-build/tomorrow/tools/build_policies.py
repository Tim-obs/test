"""Build policies.json (shopPolicyUpdate inputs) from src/html/policies__*.html (untrusted DATA, parsed only).

body = inner HTML of .shopify-policy__body .rte (policy content only, no theme wrapper/title).
Run: python3 -I build_policies.py
"""
import sys, re, os, glob
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib
from htmlslice import inner_html_spans, has_class
from bs4 import BeautifulSoup

TYPES = {
    'refund-policy': 'REFUND_POLICY',
    'shipping-policy': 'SHIPPING_POLICY',
    'privacy-policy': 'PRIVACY_POLICY',
    'terms-of-service': 'TERMS_OF_SERVICE',
    'contact-information': 'CONTACT_INFORMATION',
    'legal-notice': 'LEGAL_NOTICE',
    'terms-of-sale': 'TERMS_OF_SALE',
    'subscription-policy': 'SUBSCRIPTION_POLICY',
}


def main():
    maps = lib.Maps()
    rm = lib.Remapper(maps)
    index = lib.load_json(lib.SRC + '/json/crawl_index.json')
    items, skipped = [], []
    for handle, ptype in TYPES.items():
        path = '/policies/' + handle
        st = index.get(path, {}).get('status')
        f = lib.SRC + '/html/policies__%s.html' % handle
        if st != 200 or not os.path.exists(f):
            skipped.append({'type': ptype, 'live_path': path, 'live_status': st,
                            'why': 'not set on live (404) -> leave empty on Nova'})
            continue
        raw = open(f, encoding='utf-8').read()
        spans = inner_html_spans(raw, lambda t, a, anc: t == 'div' and has_class(a, 'rte') and
                                 any(has_class(x, 'shopify-policy__body') for _, x in anc))
        assert len(spans) == 1, (handle, spans)
        live_body = raw[spans[0][0]:spans[0][1]].strip()
        soup = BeautifulSoup(raw, 'lxml')
        h1 = soup.select_one('.shopify-policy__title h1')
        body, rep = rm.remap_html(live_body)
        text = lib.text_of_html_spaced(live_body)
        notes = []
        if ptype == 'PRIVACY_POLICY':
            m = re.search(r'Last updated:?\s*([A-Z][a-z]+ \d{1,2}, \d{4})', text)
            notes.append('Looks like Shopify\'s generated privacy policy template%s. If the SOURCE store uses the '
                         'AUTOMATED privacy policy (Settings > Policies > Privacy policy "Automated management"), '
                         'switch that on for Nova instead of pasting this static copy (a pasted copy is not kept up to '
                         'date). Check in the source admin tomorrow.' % (' ("Last updated: %s")' % m.group(1) if m else ''))
        if '[LINK]' in live_body or re.search(r'\[[A-Z ]{3,}\]', text):
            notes.append('Contains template placeholder(s) %s exactly as on live - kept verbatim; ask the merchant to '
                         'fill them.' % sorted(set(re.findall(r'\[[A-Z ]{3,}\]', text))))
        if ptype == 'LEGAL_NOTICE' and len(text) < 200:
            notes.append('Live legal notice is (almost) empty: "%s" - copied as is.' % text)
        if ptype == 'CONTACT_INFORMATION':
            notes.append('Company details kept unchanged (support@novacareus.com is the support mailbox on both '
                         'stores). Shopify may require address/phone fields for this policy in some regions.')
        if 'font-claude-response-body' in live_body or 'Polaris' in live_body:
            notes.append('Body contains copied editor/Polaris class names (e.g. font-claude-response-body) - harmless, '
                         'kept verbatim.')
        emails = sorted(set(re.findall(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+', text)))
        items.append({
            '_meta': {'live_url': index[path]['final_url'], 'live_title': lib.norm_ws(h1.get_text()) if h1 else None,
                      'source': 'src/html/policies__%s.html -> inner HTML of .shopify-policy__body .rte' % handle,
                      'live_body_chars': len(live_body), 'emails_in_text': emails, 'notes': notes,
                      'remap_report': {'images': rep['images'], 'links_made_relative': rep['links_made_relative'],
                                       'links_rewritten': rep['links_rewritten'],
                                       'domain_text_replaced': rep['domain_text_replaced'],
                                       'internal_link_targets': sorted(set(rep['internal_targets'])),
                                       'unmapped': rep['unmapped']}},
            'mutation': 'shopPolicyUpdate',
            'variables': {'shopPolicy': {'type': ptype, 'body': body}},
        })
        print(ptype, len(live_body), 'imgs', rep['images'], 'rel', rep['links_made_relative'],
              'dom', rep['domain_text_replaced'], 'unmapped', rep['unmapped'], sorted(set(rep['internal_targets'])),
              emails, notes and [n[:60] for n in notes])
    lib.write_json(lib.OUT + '/policies.json', {
        '_meta': {
            'what': 'Store policies for Nova (Settings > Policies). One shopPolicyUpdate call per item.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'notes': [
                'Body = the policy content HTML only; links to novacareus.com made relative, the text "novacareus.com" '
                'replaced by "novahcare.us"; support@novacareus.com and all company details unchanged.',
                'shopPolicyUpdate needs the write_legal_policies access scope.',
                'Compare each body with the source shopPolicies query (PLAN step S2) before writing: the source '
                'admin copy is authoritative (the storefront copy can differ in whitespace only).',
            ],
            'skipped': skipped,
        },
        'items': items,
    })


if __name__ == '__main__':
    main()
