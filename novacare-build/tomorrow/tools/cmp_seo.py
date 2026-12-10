# Compare crawled meta description with the product description text (to tell custom SEO from auto-generated)
import sys, json, glob, os, re
from bs4 import BeautifulSoup
S = sys.argv[1]
def norm(s): return re.sub(r'\s+', ' ', s or '').strip()
for f in sorted(glob.glob(S + '/src/json/product_*.js.json')):
    d = json.load(open(f))
    h = d['handle']
    hf = S + '/src/html/products__' + (h if h.isascii() else 'christmas-gift-service-_F0_9F_8E_81') + '.html'
    soup = BeautifulSoup(open(hf, encoding='utf-8').read(), 'lxml')
    md = soup.find('meta', attrs={'name': 'description'}).get('content')
    t = norm(soup.title.get_text())
    desc_txt = norm(BeautifulSoup(d['description'], 'lxml').get_text(' '))
    desc_txt2 = norm(BeautifulSoup(d['description'], 'lxml').get_text(''))
    m = norm(md)
    rel = 'EQUAL' if m in (desc_txt, desc_txt2) else ('PREFIX' if desc_txt.startswith(m) or desc_txt2.startswith(m) else 'DIFF')
    print(h, '| title:', t, '| meta len', len(md), '| desc text len', len(desc_txt2), '|', rel)
    if rel == 'DIFF':
        print('   meta:', m[:200]); print('   desc:', desc_txt2[:200])
