# Print <title>, meta description, og tags for crawled HTML files (read-only, untrusted input parsed as data)
import sys, glob, os, html
from bs4 import BeautifulSoup
for f in sys.argv[1:]:
    raw = open(f, encoding='utf-8', errors='replace').read()
    soup = BeautifulSoup(raw, 'lxml')
    t = soup.title.get_text() if soup.title else None
    md = soup.find('meta', attrs={'name': 'description'})
    ogi = soup.find('meta', attrs={'property': 'og:image'})
    ogt = soup.find('meta', attrs={'property': 'og:title'})
    print('==', os.path.basename(f))
    print('  title:', repr(t.strip() if t else t))
    print('  desc :', repr(md.get('content') if md else None))
    print('  og:title:', repr(ogt.get('content') if ogt else None))
    print('  og:image:', repr(ogi.get('content') if ogi else None))
