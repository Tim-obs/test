"""Build navigation/menus.json (menuUpdate/menuCreate) and redirects.json (urlRedirectCreate).

Menus are read from the live header/footer markup (build/inventory/home/header.html, footer.html; untrusted DATA).
Run: python3 -I build_nav.py
"""
import sys, re, os, glob
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib
from bs4 import BeautifulSoup

INV = lib.SCRATCH + '/build/inventory/home'
PAGES = {os.path.basename(p)[:-5] for p in glob.glob(lib.OUT + '/pages/*.json')}
PRODUCTS = {os.path.basename(p)[:-5] for p in glob.glob(lib.OUT + '/products/*.json') if not p.endswith('.update.json')}
PRODUCTS.add(lib.MAIN_NOVA_HANDLE)
BLOGS = {'news', 'saved-lives'}


def item_for(title, live_href):
    """Map one live menu link to a MenuItemCreateInput (+ the Nova URL it resolves to)."""
    path = re.sub(r'^https?://(?:www\.)?novacareus\.com', '', live_href) or '/'
    nova = lib.rewrite_internal_path(path)
    m = re.match(r'^/(pages|blogs|products)/([^/?#]+)$', nova)
    if nova == '/':
        return {'title': title, 'type': 'FRONTPAGE', 'url': '/'}, nova
    if nova == '/collections/all':
        return {'title': title, 'type': 'CATALOG', 'url': '/collections/all'}, nova
    if m and m.group(1) == 'pages' and m.group(2) in PAGES:
        return {'title': title, 'type': 'PAGE', 'resourceId': '<<GID:page:%s>>' % m.group(2)}, nova
    if m and m.group(1) == 'blogs' and m.group(2) in BLOGS:
        return {'title': title, 'type': 'BLOG', 'resourceId': '<<GID:blog:%s>>' % m.group(2)}, nova
    if m and m.group(1) == 'products' and m.group(2) in PRODUCTS:
        return {'title': title, 'type': 'PRODUCT', 'resourceId': '<<GID:product:%s>>' % m.group(2)}, nova
    return {'title': title, 'type': 'HTTP', 'url': nova}, nova


def read_lists():
    hdr = BeautifulSoup(open(INV + '/header.html', encoding='utf-8').read(), 'lxml')
    ftr = BeautifulSoup(open(INV + '/footer.html', encoding='utf-8').read(), 'lxml')
    ul = hdr.select_one('ul.list-menu--inline')
    main = [(lib.norm_ws(a.get_text(' ')), a.get('href')) for a in ul.find_all('a')]
    # nested items? (desktop list-menu with <details> submenus)
    nested = bool(ul.select('details, ul ul'))
    footer_lists = []
    for heading in ftr.select('h2.footer-block__heading'):
        block = heading.find_parent(class_=re.compile(r'footer-block'))
        ul2 = block.find('ul') if block else None
        if ul2 is None:
            continue
        footer_lists.append((lib.norm_ws(heading.get_text(' ')),
                             [(lib.norm_ws(a.get_text(' ')), a.get('href')) for a in ul2.find_all('a')]))
    return main, nested, footer_lists


def main():
    main_links, nested, footer_lists = read_lists()
    assert not nested, 'main menu has submenus - extend the builder'
    menus = []

    def build(title, links):
        items, mapping = [], []
        for t, href in links:
            it, nova = item_for(t, href)
            items.append(it)
            mapping.append({'title': t, 'live_href': href, 'nova_url': nova, 'type': it['type']})
        return items, mapping

    items, mapping = build('Main menu', main_links)
    menus.append({
        '_meta': {'source': 'build/inventory/home/header.html (desktop ul.list-menu--inline; the mobile drawer has the '
                            'same 8 links, flat, no submenus)',
                  'menu_title_note': 'The menu title is not public; "Main menu" is the Shopify default title of the '
                                     'main-menu (kept).',
                  'items_live_to_nova': mapping},
        'mutation': 'menuUpdate',
        'variables': {'id': '<<GID:menu:main-menu>>', 'title': 'Main menu', 'items': items},
    })
    plan = [('footer', 'menuUpdate'), ('terms', 'menuCreate')]
    for (heading, links), (handle, mut) in zip(footer_lists, plan):
        items, mapping = build(heading, links)
        v = {'title': heading, 'handle': handle, 'items': items}
        if mut == 'menuUpdate':
            v = {'id': '<<GID:menu:%s>>' % handle, 'title': heading, 'items': items}
        menus.append({
            '_meta': {'source': 'build/inventory/home/footer.html (footer link-list block headed "%s")' % heading,
                      'menu_title_note': 'Menu title = the footer block heading shown on live ("%s"). The real source '
                                         'menu title/handle is not public - compare with the source Menus query '
                                         '(PLAN step S2) and use the source title if it differs.' % heading,
                      'handle_note': ('default Nova menu "footer" (exists on every new store) -> menuUpdate'
                                      if handle == 'footer' else
                                      'NEW menu "terms" (handle guessed; the live handle is not public). The Nova '
                                      'theme team must point the 2nd footer link list at the handle used here.'),
                      'items_live_to_nova': mapping},
            'mutation': mut,
            'variables': v,
        })
    lib.write_json(lib.OUT + '/navigation/menus.json', {
        '_meta': {
            'what': 'Navigation for Nova: main menu (8 flat items) and the two footer link lists. Item titles verbatim '
                    'from live.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'order': 'Run AFTER pages, blogs and products exist (resourceId placeholders must resolve).',
            'notes': [
                'menuUpdate REPLACES the whole item list: the Nova defaults (main menu Home/Catalog/Contact, footer '
                'Search) disappear - intended.',
                'Default menus (main-menu, footer) keep their handle: handle is omitted in menuUpdate on purpose.',
                '"Order Tracking" points to the new native page /pages/track-order (live: /apps/track-my-order app '
                'page); "All products" in the footer points to the main product /products/%s (live: /products/%s).'
                % (lib.MAIN_NOVA_HANDLE, lib.MAIN_LIVE_HANDLE),
                'If a resourceId placeholder cannot be resolved (resource missing), use {"type": "HTTP", "url": '
                '<nova_url from items_live_to_nova>} for that item instead.',
                'Menu item input fields used: title, type, url (FRONTPAGE/CATALOG/HTTP) or resourceId (PAGE/BLOG/'
                'PRODUCT); no nested items on live.',
            ],
        },
        'lookup': {'query': 'query NovaMenus { menus(first: 25) { nodes { id title handle isDefault '
                            'items { id title type url resourceId } } } }'},
        'menus': menus,
    })

    # ---------------- redirects ----------------
    index = lib.load_json(lib.SRC + '/json/crawl_index.json')
    dead_articles = sorted(k for k, v in index.items() if v.get('status') == 404 and k.startswith('/blogs/'))
    redirects = [
        {'path': '/products/' + lib.MAIN_LIVE_HANDLE, 'target': '/products/' + lib.MAIN_NOVA_HANDLE,
         'why': 'main product handle differs on Nova (350 links on live, ads, Google index)'},
        {'path': '/apps/track-my-order', 'target': '/pages/track-order',
         'why': 'live order tracking is an app page (Synctrack app proxy); Nova uses the native page. Shopify applies '
                'a redirect only when the path 404s - fine as long as no app proxy is installed on /apps/track-my-order '
                'on Nova. Verify after creating: GET https://novahcare.us/apps/track-my-order must 301 to /pages/track-order.'},
        {'path': '/collections/all/products/' + lib.MAIN_LIVE_HANDLE,
         'target': '/collections/all/products/' + lib.MAIN_NOVA_HANDLE,
         'why': 'collection-scoped product URL of the main product (catalog grid links on live use /products/..., '
                'this covers shared/indexed collection-scoped links)'},
        {'path': '/collections/frontpage/products/' + lib.MAIN_LIVE_HANDLE,
         'target': '/collections/frontpage/products/' + lib.MAIN_NOVA_HANDLE,
         'why': 'same for the "Home page" collection (frontpage)'},
        {'path': '/products/novacare-family-safety-kit', 'target': '/products/novacare-family-hero-kit',
         'why': 'INFERRED: product descriptions (fire blanket, first aid kit, family hero kit) link to '
                '/products/novacare-family-safety-kit, an older handle of the Family Hero Kit; Shopify most likely '
                'keeps an automatic redirect for it on the source store - confirm in the source urlRedirects export.'},
    ]
    optional = [
        {'path': '/blogs/saved-lives/life-saved-160', 'target': '/blogs/saved-lives/story-160',
         'why': 'OPTIONAL fix (404 on live too): the article "LIFE SAVED #160" lives at story-160; the News article '
                'lives-saved-2026-report links to life-saved-160.'},
    ]
    lib.write_json(lib.OUT + '/redirects.json', {
        '_meta': {
            'what': 'URL redirects for Nova (Online Store > Navigation > URL redirects). One urlRedirectCreate per item.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'order': 'Run AFTER the target pages/products exist. Redirects only fire for paths that 404 on Nova.',
            'notes': [
                'Tomorrow export ALL urlRedirects of the SOURCE store (PLAN step S2) and recreate each one whose target '
                'exists on Nova (map targets through the same path rewrites: /products/%s -> /products/%s, '
                '/apps/track-my-order -> /pages/track-order). Skip duplicates of the paths below.'
                % (lib.MAIN_LIVE_HANDLE, lib.MAIN_NOVA_HANDLE),
                'christmas-gift-service-🎁: if Nova stores the product handle differently (emoji dropped or '
                'percent-encoded differently), add a redirect from /products/christmas-gift-service-%F0%9F%8E%81 to '
                'the handle Nova returns.',
                'All other live URLs (pages, blogs, articles, policies, other products, /collections/all, '
                '/collections/frontpage) keep the same path on Nova -> no redirect needed.',
                'Dead links on live (404 there too, linked from article bodies): %s. They are kept in the article '
                'bodies as on live; no redirect target exists except the optional one below.' % ', '.join(dead_articles),
            ],
            'optional': [{'mutation': 'urlRedirectCreate', 'variables': {'urlRedirect': {'path': o['path'],
                                                                                         'target': o['target']}},
                          'why': o['why']} for o in optional],
        },
        'items': [{'mutation': 'urlRedirectCreate', 'variables': {'urlRedirect': {'path': r['path'],
                                                                                  'target': r['target']}},
                   'why': r['why']} for r in redirects],
    })
    for m in menus:
        print(m['mutation'], m['variables'].get('title'), [(i['title'], i['type'], i.get('url') or i.get('resourceId'))
                                                           for i in m['variables']['items']])
    print('redirects', len(redirects), 'optional', len(optional))


if __name__ == '__main__':
    main()
