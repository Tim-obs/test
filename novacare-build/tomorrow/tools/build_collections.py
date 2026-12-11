"""Build collections/frontpage.json - the only custom collection visible on live ("Home page", handle frontpage).

Run: python3 -I build_collections.py
"""
import sys, re
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib


def main():
    raw = open(lib.SRC + '/html/collections__frontpage.html', encoding='utf-8').read()
    members = sorted(set(re.findall(r'href="/products/([^"?#/]+)', raw)))
    members = [lib.MAIN_NOVA_HANDLE if h == lib.MAIN_LIVE_HANDLE else h for h in members]
    pids = ['<<GID:product:%s>>' % h for h in members]
    lib.write_json(lib.OUT + '/collections/frontpage.json', {
        '_meta': {
            'what': 'Live has one collection besides /collections/all: "Home page" (handle frontpage), a manual '
                    'collection with the main product only (src/html/collections__frontpage.html). Every new Shopify '
                    'store already has this collection, so normally only the product is added.',
            'live_members': members,
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'notes': ['/collections/all on live lists all 13 products -> every product must be published to the '
                      'Online Store (publish block in each products/*.json).',
                      'Description, image, sort order, SEO and metafields of the source collection are not public: '
                      'take them from the source Collections query (PLAN step S2) and add them to collectionUpdate '
                      'if they are set.'],
        },
        'lookup': {'query': 'query Frontpage { collectionByHandle(handle: "frontpage") { id title handle '
                            'products(first: 20) { nodes { handle } } } }'},
        'if_exists': {'mutation': 'collectionAddProducts',
                      'variables': {'id': '<<GID:collection:frontpage>>', 'productIds': pids}},
        'if_missing': {'mutation': 'collectionCreate',
                       'variables': {'input': {'title': 'Home page', 'handle': 'frontpage', 'products': pids}},
                       'then': {'mutation': 'publishablePublish',
                                'variables': {'id': '<<GID:collection:frontpage>>',
                                              'input': [{'publicationId': '<<GID:publication:online-store>>'}]}}},
    })
    print('frontpage members:', members)


if __name__ == '__main__':
    main()
