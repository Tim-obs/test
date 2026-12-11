"""HEAD-check every URL in media_url_map.json on Shopify's CDN (parallel). Prints counts and failures."""
import json, os, sys, urllib.request, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = json.load(open(os.path.join(ROOT, 'media_url_map.json')))['by_file']
only = set(sys.argv[1:])
def head(item):
    name, url = item
    req = urllib.request.Request(url, method='HEAD')
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return name, r.status, r.headers.get('Content-Type', '')
    except Exception as e:
        return name, getattr(e, 'code', str(e)), ''
items = [(k, v) for k, v in m.items() if not only or k in only]
with cf.ThreadPoolExecutor(16) as ex:
    res = list(ex.map(head, items))
bad = [r for r in res if r[1] != 200 or not r[2].startswith('image/')]
print(len(res), 'checked,', len(res) - len(bad), 'ok,', len(bad), 'failed')
for r in bad[:40]: print('  FAIL', r)
