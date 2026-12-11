"""Build media_url_map.json: review photos -> Nova Files (Shopify CDN).

Shopify drops leading dashes and underscores from file names and renames any name ending in a reserved size suffix (_thumb),
so: full photos map to BASE + name without leading dashes; photo thumbnails map to their full photo resized by
the CDN (?width=480); video poster thumbnails map to the uploaded file's real URL (posters.json, looked up).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BASE = 'https://cdn.shopify.com/s/files/1/0868/9988/4268/files/'
used = [l.split('\t')[0] for l in open(os.path.join(ROOT, 'media_files.txt')).read().splitlines()]
full = {n for n in used if not n.endswith('_thumb.jpg')}
posters = json.load(open(os.path.join(HERE, 'posters.json'))) if os.path.exists(os.path.join(HERE, 'posters.json')) else {}
by_file, missing = {}, []
for n in used:
    if not n.endswith('_thumb.jpg'):
        by_file[n] = BASE + n.lstrip('-_')
    elif n.replace('_thumb.jpg', '.jpg') in full:
        by_file[n] = BASE + n.replace('_thumb.jpg', '.jpg').lstrip('-_') + '?width=480'
    elif n in posters:
        by_file[n] = posters[n]
    else:
        missing.append(n)
json.dump({'by_file': by_file}, open(os.path.join(ROOT, 'media_url_map.json'), 'w'), indent=1, sort_keys=True)
print(len(by_file), 'mapped;', len(missing), 'missing:', missing)
