"""Build blogs/blogs.json (blogCreate inputs) and blogs/articles/<blog>__<handle>.json (articleCreate inputs).

Sources (untrusted DATA, parsed only):
  - src/json/blog_<blog>_p1..4.atom   : title, handle, body (content), summary, published, author
  - src/html/blogs__<blog>__<h>.html  : featured image (og:image + hero <img alt>), custom SEO title/description,
                                        and the full article for live articles that are NOT in the atom feed
Run: python3 -I build_blogs.py
"""
import sys, re, os, glob, json, html as H, datetime, collections
sys.path.insert(0, '/home/user/test/novacare-build/tomorrow/tools')
import lib
from htmlslice import inner_html_spans, has_class
from bs4 import BeautifulSoup
import xml.etree.ElementTree as ET

A = {'a': 'http://www.w3.org/2005/Atom'}
BLOGS = collections.OrderedDict([('saved-lives', 'Life Saved Stories'), ('news', 'News')])
READ_MORE = re.compile(r'\s*<p>\s*<a class="read-more"[^>]*>\s*More\s*</a>\s*</p>\s*$', re.S)
EMAIL_RE = re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+')
BLANKS = re.compile(r'\n\s*\n+')
LOGO_RE = re.compile(r'(?:https?:)?//(?:www\.)?novacareus\.com/cdn/shop/logo\.png')
LIVE_LOGO = 'https://novacareus.com/cdn/shop/files/Untitled_design_15.png'  # header logo on live (in the image map)


def parse_feed(path):
    raw = open(path, encoding='utf-8').read()
    if '<!ENTITY' in raw or '<!DOCTYPE' in raw:
        raise SystemExit('refusing to parse feed with DTD/entities: ' + path)
    root = ET.fromstring(raw)
    out = []
    for e in root.findall('a:entry', A):
        link = e.find('a:link', A).get('href')
        s = e.find('a:summary', A)
        au = e.find('a:author/a:name', A)
        out.append({'url': link, 'handle': link.rstrip('/').rsplit('/', 1)[1], 'title': e.find('a:title', A).text,
                    'published': e.find('a:published', A).text, 'updated': e.find('a:updated', A).text,
                    'author': au.text if au is not None else None,
                    'summary': s.text if s is not None else None, 'content': e.find('a:content', A).text or ''})
    return out


def to_utc(s):
    d = datetime.datetime.fromisoformat(s.replace('Z', '+00:00'))
    return d.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def page_info(raw):
    soup = BeautifulSoup(raw, 'lxml')
    info = {}
    info['title_tag'] = soup.title.get_text() if soup.title else None
    md = soup.find('meta', attrs={'name': 'description'})
    info['meta_description'] = md.get('content') if md else None
    og = soup.find('meta', attrs={'property': 'og:image'})
    info['og_image'] = og.get('content') if og else None
    hero = soup.select_one('.article-template__hero-container img')
    info['hero_alt'] = hero.get('alt') if hero is not None else None
    h1 = soup.select_one('h1.article-template__title')
    info['h1'] = lib.norm_ws(h1.get_text()) if h1 else None
    t = soup.select_one('time[datetime]')
    info['time'] = t.get('datetime') if t else None
    ex = soup.select_one('.article-template__excerpt')
    info['excerpt_text'] = lib.norm_ws(ex.get_text()) if ex else ''
    info['ld_author'] = None
    for sc in soup.find_all('script', attrs={'type': 'application/ld+json'}):
        txt = sc.string or ''
        try:
            data = json.loads(txt)
        except Exception:
            continue
        for d in (data if isinstance(data, list) else [data]):
            if isinstance(d, dict) and d.get('@type') in ('Article', 'BlogPosting', 'NewsArticle'):
                au = d.get('author')
                if isinstance(au, dict):
                    info['ld_author'] = au.get('name')
    spans = inner_html_spans(raw, lambda tg, a, anc: tg == 'div' and has_class(a, 'article-template__content'))
    info['body'] = raw[spans[0][0]:spans[0][1]].strip() if len(spans) == 1 else None
    info['body_spans'] = len(spans)
    return info


def is_auto_description(md, summary_html, content_html):
    """Shopify default meta description for an article = excerpt (summary) or content text, truncated."""
    nmd = lib.norm_ws(md).rstrip('.… ').strip()
    if not nmd:
        return True
    probe = nmd[:max(1, len(nmd) - 3)]
    for src in (summary_html, content_html):
        if not src:
            continue
        for txt in (lib.text_of_html(src), lib.text_of_html_spaced(src)):
            if txt.startswith(probe):
                return True
    return False


def main():
    maps = lib.Maps()
    rm = lib.Remapper(maps)
    index = lib.load_json(lib.SRC + '/json/crawl_index.json')
    manifest = {e['rel']: e for e in lib.load_json(lib.SRC + '/json/media_manifest.json')}
    live_404 = {k for k, v in index.items() if v.get('status') == 404}
    known_live = {k for k, v in index.items() if v.get('status') == 200}
    product_handles = {os.path.basename(p)[len('product_'):-len('.js.json')]
                       for p in glob.glob(lib.SRC + '/json/product_*.js.json')}
    product_handles.add(lib.MAIN_NOVA_HANDLE)
    page_handles ={os.path.basename(p)[:-len('.json')] for p in glob.glob(lib.OUT + '/pages/*.json')}

    # ---------- collect articles ----------
    articles = collections.OrderedDict()
    for blog in BLOGS:
        for p in sorted(glob.glob(lib.SRC + '/json/blog_%s_p*.atom' % blog)):
            for e in parse_feed(p):
                articles.setdefault((blog, e['handle']), dict(e, blog=blog, origin='feed'))
    feed_keys = set(articles)
    for f in sorted(glob.glob(lib.SRC + '/html/blogs__*__*.html')):
        blog, handle = os.path.basename(f)[len('blogs__'):-len('.html')].split('__', 1)
        path = '/blogs/%s/%s' % (blog, handle)
        if (blog, handle) in articles or index.get(path, {}).get('status') != 200:
            continue
        articles[(blog, handle)] = {'blog': blog, 'handle': handle, 'origin': 'html', 'url': index[path]['final_url']}

    # ---------- blogs.json ----------
    blog_items, blog_notes = [], []
    for blog, title in BLOGS.items():
        raw = open(lib.SRC + '/html/blogs__%s.html' % blog, encoding='utf-8').read()
        soup = BeautifulSoup(raw, 'lxml')
        ttag = lib.seo_title_from_title_tag(soup.title.get_text()) if soup.title else None
        md = soup.find('meta', attrs={'name': 'description'})
        tmpl_ids = sorted(set(re.findall(r'template--(\d+)__main', raw)))
        item = {
            '_meta': {'handle': blog, 'live_url': index.get('/blogs/' + blog, {}).get('final_url'),
                      'live_seo': {'title_tag': ttag, 'meta_description': md.get('content') if md else None},
                      'live_template_ids': tmpl_ids},
            'mutation': 'blogCreate',
            'variables': {'blog': {'title': title, 'handle': blog, 'commentPolicy': 'CLOSED', 'templateSuffix': None}},
            'if_handle_already_exists': {
                'mutation': 'blogUpdate',
                'variables': {'id': '<<GID:blog:%s>>' % blog,
                              'blog': {'title': title, 'commentPolicy': 'CLOSED', 'templateSuffix': None}},
            },
        }
        if ttag and ttag != title:
            item['variables']['blog']['metafields'] = [{'namespace': 'global', 'key': 'title_tag',
                                                        'type': 'single_line_text_field', 'value': ttag}]
        blog_items.append(item)
    tmpl_by_blog = {b['_meta']['handle']: b['_meta']['live_template_ids'] for b in blog_items}
    if len({tuple(v) for v in tmpl_by_blog.values()}) > 1:
        blog_notes.append('Live renders the two blogs with DIFFERENT blog templates (section ids %s) - one blog uses an '
                          'alternate template (news has a newsletter section, saved-lives has not). The Nova theme ships '
                          'one blog.json, so templateSuffix stays null for both; if the source Blogs query shows a '
                          'templateSuffix, use it only if the Nova theme has that blog.<suffix>.json.'
                          % json.dumps(tmpl_by_blog))
    lib.write_json(lib.OUT + '/blogs/blogs.json', {
        '_meta': {
            'what': 'Blogs for Nova. Create BEFORE the articles; articles reference <<GID:blog:<handle>>>.',
            'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
            'notes': [
                'New Shopify stores already contain a blog "News" (handle news). Run the lookup first: if a blog with '
                'the handle exists, do NOT blogCreate it again (Shopify would make "news-1") - use its id '
                '(if_handle_already_exists.blogUpdate).',
                'commentPolicy CLOSED is inferred: live article pages show no comment form, comment count or comment '
                'list. Confirm with the source Blogs query (commentPolicy) tomorrow and copy that value.',
                'Live blog pages have no custom SEO (title tag = blog title, no meta description) -> nothing to set.',
            ] + blog_notes,
        },
        'lookup': {'query': 'query NovaBlogs { blogs(first: 20) { nodes { id title handle commentPolicy templateSuffix } } }'},
        'items': blog_items,
    })

    # ---------- articles ----------
    report = collections.OrderedDict()
    body_checks = collections.Counter()
    for (blog, handle), a in articles.items():
        path = '/blogs/%s/%s' % (blog, handle)
        html_file = lib.SRC + '/html/blogs__%s__%s.html' % (blog, handle)
        notes, seo_notes, inferred = [], [], []
        pi = page_info(open(html_file, encoding='utf-8').read()) if os.path.exists(html_file) else None
        if a['origin'] == 'feed':
            title = a['title']
            live_body = (a['content'] or '').strip()
            summary = READ_MORE.sub('', (a['summary'] or '').strip()).strip() or None
            published = a['published']
            author = a['author']
            sources = ['src/json/blog_%s_p*.atom (entry %s)' % (blog, a['url'])]
            if pi:
                sources.append('src/html/blogs__%s__%s.html (featured image, hero alt, SEO)' % (blog, handle))
                if pi['body'] == live_body:
                    body_checks['page_body_equals_feed'] += 1
                elif pi['body'] and BLANKS.sub('\n', pi['body']) == BLANKS.sub('\n', live_body):
                    # the atom feed collapses blank lines; the page prints article.content exactly -> use the page copy
                    body_checks['page_body_differs_only_by_blank_lines(feed collapses them) -> page body used'] += 1
                    live_body = pi['body']
                    sources.append('body taken from the live page (div.article-template__content = article.content): '
                                   'identical to the feed content except blank lines, which the feed collapses')
                else:
                    body_checks['page_body_differs -> feed body used'] += 1
                    notes.append('Live page body differs from the feed content beyond whitespace - feed body used; '
                                 'compare with the source article tomorrow.')
        else:
            title = pi['h1']
            live_body = pi['body']
            summary = ('<p>%s</p>' % H.escape(pi['excerpt_text'], quote=False)) if pi['excerpt_text'] else None
            published = pi['time']
            author = pi['ld_author']
            sources = ['src/html/blogs__%s__%s.html (NOT in the atom feed - the feed is capped; full article taken '
                       'from the live page: div.article-template__content)' % (blog, handle)]
            inferred.append('body = inner HTML of div.article-template__content (method checked: identical to the feed '
                            'content for every article that is in both)')
            if summary:
                inferred.append('summary rebuilt from the page excerpt TEXT (the theme prints the excerpt without '
                                'markup) - the original excerpt may have had inline markup; compare with the source '
                                'article tomorrow')
            inferred.append('publishDate from <time datetime> (UTC); author from the article JSON-LD')
        # --- featured image ---
        image, img_meta = None, None
        if pi and pi.get('og_image') and '/cdn/shop/articles/' in pi['og_image']:
            live_img = pi['og_image'].split('?')[0]
            if live_img.startswith('http://'):
                live_img = 'https://' + live_img[len('http://'):]
            fname = live_img.rsplit('/', 1)[1]
            hit = maps.nova_image(fname)
            alt = lib.norm_ws(pi.get('hero_alt')) if pi.get('hero_alt') else None
            img_meta = {'live_url': live_img, 'live_filename': fname, 'nova_filename': hit[0] if hit else None,
                        'nova_url': hit[1] if hit else None, 'nova_file_id': hit[2] if hit else None,
                        'alt_source': 'hero <img alt> on the live article page'}
            if hit:
                image = {'url': hit[1]}
                if alt:
                    image['altText'] = alt
            else:
                notes.append('FEATURED IMAGE NOT IN IMAGE MAP: ' + live_img)
        elif pi:
            notes.append('no featured image on live (og:image is the shop default %s)' % pi.get('og_image'))
        # --- broken live article images inside the body (404 on live) -> featured image ---
        fixed = []
        for m in re.finditer(r'(?:https?:)?//(?:www\.)?novacareus\.com/cdn/shop/articles/([^\s"\'<>?)\\]+)', live_body):
            fn = m.group(1)
            if maps.nova_image(fn) is None and manifest.get('articles/' + fn, {}).get('status') == 404 and img_meta:
                fixed.append((m.group(0), img_meta['live_url']))
        for old, new in fixed:
            live_body = live_body.replace(old, new)
            notes.append('Body referenced %s, which is 404 on live (broken image in the article JSON-LD "image"); '
                         'pointed it at this article\'s featured image instead (Nova copy).' % old)
        for m in sorted(set(LOGO_RE.findall(live_body))):
            live_body = live_body.replace(m, LIVE_LOGO)
            fixed.append((m, LIVE_LOGO))
            notes.append('Body JSON-LD used %s as publisher logo - not a Shopify file path (no such file in the live '
                         'media; most likely 404 on live). Pointed it at the store logo file (live Untitled_design_15.png '
                         '-> Nova copy).' % m)
        body, rep = rm.remap_html(live_body)
        summary_out, srep = rm.remap_html(summary) if summary else (None, None)
        # --- SEO ---
        metafields = []
        if pi:
            ttag = lib.seo_title_from_title_tag(pi['title_tag']) if pi.get('title_tag') else None
            if ttag and ttag != lib.norm_ws(title):
                metafields.append({'namespace': 'global', 'key': 'title_tag', 'type': 'single_line_text_field',
                                   'value': ttag})
                seo_notes.append('custom SEO title on live')
            md = pi.get('meta_description')
            if md and not is_auto_description(md, summary, live_body):
                v, _ = rm.remap_html(lib.norm_ws(md))
                metafields.append({'namespace': 'global', 'key': 'description_tag', 'type': 'multi_line_text_field',
                                   'value': v})
                seo_notes.append('custom meta description on live')
            if not metafields:
                seo_notes.append('live SEO title/description are Shopify defaults (article title / excerpt or content '
                                 'text) -> nothing to set')
        # --- link + content checks ---
        targets = sorted(set(rep['internal_targets']))
        dead, unknown = [], []
        for t in targets:
            p = re.split(r'[?#]', t)[0].rstrip('/') or '/'
            if p in live_404:
                dead.append(t)
            elif p.startswith('/blogs/') and p.count('/') == 3:
                b2, h2 = p.split('/')[2:4]
                if (b2, h2) not in articles:
                    unknown.append(t)
            elif p.startswith('/products/'):
                if p.split('/')[2] not in product_handles:
                    unknown.append(t)
            elif p.startswith('/pages/'):
                if p.split('/')[2] not in page_handles and p not in known_live:
                    unknown.append(t)
        if dead:
            notes.append('Links to %d URL(s) that are 404 on live too (kept as-is): %s' % (len(dead), ', '.join(dead)))
        if unknown:
            notes.append('Links to internal URL(s) not in the crawl / not created by these payloads: ' + ', '.join(unknown))
        emails = sorted(set(e for e in EMAIL_RE.findall(lib.text_of_html_spaced(body) + ' ' + body)
                            if e.lower() != 'support@novacareus.com' and not re.search(r'\.(png|jpe?g|webp|gif)$', e, re.I)))
        if emails:
            notes.append('Body contains e-mail address(es) other than support@novacareus.com (kept unchanged, check '
                         'with merchant): ' + ', '.join(emails))
        low = body.lower()
        n_ld = low.count('application/ld+json')
        if '<script' in low:
            notes.append('Body contains <script> tags (%d JSON-LD block(s)%s). Read the body back after articleCreate to '
                         'confirm Shopify stored it unchanged.' % (n_ld, '' if n_ld == low.count('<script') else ' + other scripts'))
        for tag in ('iframe', 'form', 'style'):
            if '<' + tag in low:
                notes.append('Body contains <%s>.' % tag)
        unm = list(rep['unmapped']) + (list(srep['unmapped']) if srep else [])
        art = {'blogId': '<<GID:blog:%s>>' % blog, 'title': title, 'handle': handle, 'body': body}
        if summary_out:
            art['summary'] = summary_out
        art['author'] = {'name': author}
        art['isPublished'] = True
        art['publishDate'] = to_utc(published)
        art['tags'] = []
        if image:
            art['image'] = image
        art['templateSuffix'] = None
        if metafields:
            art['metafields'] = metafields
        out = {
            '_meta': {
                'blog': blog, 'handle': handle,
                'live_url': index.get(path, {}).get('final_url', a.get('url')),
                'origin': 'atom feed' if a['origin'] == 'feed' else 'live article page only (not in the atom feed)',
                'sources': sources,
                'api_version': lib.API_VERSION, 'shapes': lib.SHAPES_NOTE,
                'live_published': published, 'live_updated': a.get('updated'),
                'tags': 'Article tags are not public (no <category> in the feed, no tag links on the blog) -> [] here; '
                        'copy them from the source Articles query tomorrow (PLAN step S2) before running this.',
                'inferred_or_guessed': inferred,
                'featured_image': img_meta,
                'seo': seo_notes,
                'notes': notes,
                'remap_report': {'images': rep['images'], 'videos': rep['videos'],
                                 'links_made_relative': rep['links_made_relative'],
                                 'links_rewritten': rep['links_rewritten'],
                                 'domain_text_replaced': rep['domain_text_replaced'] + (srep['domain_text_replaced'] if srep else 0),
                                 'internal_link_targets': targets,
                                 'unmapped': unm},
            },
            'mutation': 'articleCreate',
            'variables': {'article': art},
        }
        lib.write_json(lib.OUT + '/blogs/articles/%s__%s.json' % (blog, handle), out)
        report[(blog, handle)] = {'origin': a['origin'], 'image': bool(image), 'body_imgs': rep['images'],
                                  'unmapped': unm, 'dead': dead, 'unknown': unknown, 'seo': len(metafields),
                                  'emails': emails, 'fixed': len(fixed), 'author': author,
                                  'published': art['publishDate'], 'summary': bool(summary_out)}
    # ---------- print report ----------
    per_blog = collections.Counter(b for b, h in report)
    print('articles per blog:', dict(per_blog), 'feed:', collections.Counter(b for b, h in feed_keys))
    print('page body vs feed check:', dict(body_checks))
    for k, r in report.items():
        flag = []
        if not r['image']: flag.append('NO-IMAGE')
        if r['unmapped']: flag.append('UNMAPPED=%s' % r['unmapped'])
        if r['dead']: flag.append('DEAD=%s' % r['dead'])
        if r['unknown']: flag.append('UNKNOWN=%s' % r['unknown'])
        if r['emails']: flag.append('EMAILS=%s' % r['emails'])
        if r['fixed']: flag.append('FIXED404IMG')
        print('%-60s %-4s img=%s body_imgs=%-3d seo=%d sum=%s %s %s' % ('/'.join(k), r['origin'], r['image'],
              r['body_imgs'], r['seo'], r['summary'], r['author'], ' '.join(flag)))


if __name__ == '__main__':
    main()
