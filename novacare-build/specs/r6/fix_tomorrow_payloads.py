#!/usr/bin/env python3
"""R6b fix: the payload changes of the critic's punch list for tomorrow's admin work (orchestrator-owned files).

    python3 novacare-build/specs/r6/fix_tomorrow_payloads.py                 # dry run: print what would change
    python3 novacare-build/specs/r6/fix_tomorrow_payloads.py --out <dir>     # write patched copies to <dir> only
    python3 novacare-build/specs/r6/fix_tomorrow_payloads.py --apply         # patch novacare-build/tomorrow in place
    ... --skip P8                                                            # leave an item out (repeatable)

Standard library only. Idempotent (a second run changes nothing). Files keep their format (2-space JSON, UTF-8,
trailing newline). The fix role did NOT run --apply: tomorrow/ belongs to the orchestrator.

Items (specs/r6/critic.md section 6, specs/r6/fix.md):
- P2  article bodies: links to https://www.claudeusercontent.com/<path> (a wrong host copied from an AI preview, also on
      live) become relative store links; the device link goes to the Nova handle.
- P10 article bodies: any remaining /products/novacare-one-button-anti-choking-device -> /products/novacare-anti-choking-device
      (after P2 there are none outside _meta; the 48 relative links were already rewritten by the payload builder).
- P3  blogs.json: the News blog uses the theme's blog.news.json (newsletter section, as on live): templateSuffix "news"
      in blogCreate and blogUpdate; saved-lives stays null.
- P4  redirects.json: 9 dead article targets (8 are 404 on live too) get a redirect to the closest existing article.
- P8  pages/contact-us.json: templateSuffix null (the default page template, exactly like live). PLAN Q2 is open: skip
      this item (--skip P8) only if the merchant wants the native contact form (page.contact).
"""
import argparse
import glob
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TOMORROW = os.path.normpath(os.path.join(HERE, '..', '..', 'tomorrow'))
OLD_HANDLE = '/products/novacare-one-button-anti-choking-device'
NEW_HANDLE = '/products/novacare-anti-choking-device'
WRONG_HOSTS = ['https://www.claudeusercontent.com/', 'https://claudeusercontent.com/']
# P4: dead target -> closest existing article (titles checked against the payloads).
REDIRECTS = [
    ('/blogs/news/anti-choking-device-buyers-guide', '/blogs/news/anti-choking-device',
     'dead on live too; "Anti-Choking Device Buyer\'s Guide" -> the buyer\'s guide article'),
    ('/blogs/news/anti-choking-device-faq', '/blogs/news/parent-choking-faq',
     'dead on live too; "Anti-Choking Device FAQ" -> the FAQ article'),
    ('/blogs/news/are-anti-choking-devices-worth-it', '/blogs/news/do-anti-choking-devices-work',
     'linked through the wrong host on live; "Are Anti-Choking Devices Worth It" -> "Do Anti-Choking Devices Work"'),
    ('/blogs/news/best-anti-choking-device-families', '/blogs/news/best-anti-choking-device-toddlers',
     'dead on live too; "Best Anti-Choking Device for Families" -> the best-device article'),
    ('/blogs/news/gagging-vs-choking-babies-toddlers-tell-difference', '/blogs/news/baby-gag-reflex-explained-why-babies-gag',
     'dead on live too; "Gagging vs. Choking" -> the gag reflex article'),
    ('/blogs/news/how-to-choose-anti-choking-device', '/blogs/news/anti-choking-device',
     'dead on live too; "How to Choose a Real Anti-Choking Device" -> the buyer\'s guide article'),
    ('/blogs/news/how-to-save-a-choking-baby', '/blogs/news/choking-first-aid',
     'dead on live too; "How to Save a Choking Baby" -> the choking first aid guide'),
    ('/blogs/news/how-to-save-choking-baby', '/blogs/news/choking-first-aid',
     'dead on live too; "How to Save a Choking Baby" -> the choking first aid guide'),
    ('/blogs/saved-lives/life-saved-160', '/blogs/saved-lives/story-160',
     'dead on live too; the article "LIFE SAVED #160" lives at story-160 (was the optional redirect)'),
]
OLD_DEAD_LINKS_NOTE = 'Dead links on live (404 there too, linked from article bodies)'
NEW_DEAD_LINKS_NOTE = ('Dead links in article bodies (8 are 404 on live too, 1 was hidden behind a wrong host): R6b fix P4 '
                       'redirects each to the closest existing article (items below, after the main ones). Run them '
                       'after N8 (articles), because a redirect needs its target.')
OLD_BLOG_NOTE = 'Live renders the two blogs with DIFFERENT blog templates'
NEW_BLOG_NOTE = ('Live renders the two blogs with DIFFERENT blog templates (news has a newsletter section, saved-lives has '
                 'not). The Nova theme ships blog.json and blog.news.json (main-blog + newsletter), so news gets '
                 'templateSuffix "news" and saved-lives stays null (R6b fix P3). If the theme is not uploaded yet when '
                 'N7 runs, Shopify may refuse the suffix: then create the blog with null and set "news" after the upload.')


def load(path):
    with open(path, encoding='utf-8') as fh:
        return json.load(fh)


def dump(data):
    return json.dumps(data, indent=2, ensure_ascii=False) + '\n'


def fix_links(text):
    out = text
    for host in WRONG_HOSTS:
        out = out.replace(host, '/')
    return out.replace(OLD_HANDLE, NEW_HANDLE)


def walk_strings(obj, fn, skip=('_meta',)):
    """Apply fn to every string outside the skipped keys; returns the new object."""
    if isinstance(obj, dict):
        return {k: (v if k in skip else walk_strings(v, fn, skip)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [walk_strings(v, fn, skip) for v in obj]
    return fn(obj) if isinstance(obj, str) else obj


def patch_articles(root, report):
    for path in sorted(glob.glob(os.path.join(root, 'blogs', 'articles', '*.json'))):
        data = load(path)
        hosts = sum(json.dumps(data.get('variables'), ensure_ascii=False).count(h[:-1]) for h in WRONG_HOSTS[:1])
        old = json.dumps(data.get('variables'), ensure_ascii=False).count(OLD_HANDLE)
        new = walk_strings(data, fix_links)
        if new != data:
            report.append((path, f'P2/P10: {hosts} wrong-host link(s), {old} old-handle link(s) -> relative store links'))
            yield path, new


def patch_blogs(root, report):
    path = os.path.join(root, 'blogs', 'blogs.json')
    data = load(path)
    new = json.loads(json.dumps(data))
    for item in new.get('items', []):
        handle = item['variables']['blog'].get('handle')
        if handle == 'news':
            item['variables']['blog']['templateSuffix'] = 'news'
            item['if_handle_already_exists']['variables']['blog']['templateSuffix'] = 'news'
    notes = new.get('_meta', {}).get('notes', [])
    for i, note in enumerate(notes):
        if note.startswith(OLD_BLOG_NOTE):
            notes[i] = NEW_BLOG_NOTE
    if new != data:
        report.append((path, 'P3: news templateSuffix null -> "news" (blogCreate and blogUpdate); saved-lives stays null'))
        yield path, new


def patch_redirects(root, report):
    path = os.path.join(root, 'redirects.json')
    data = load(path)
    new = json.loads(json.dumps(data))
    have = {i['variables']['urlRedirect']['path'] for i in new.get('items', [])}
    added = 0
    for src, target, why in REDIRECTS:
        if src in have:
            continue
        new['items'].append({'mutation': 'urlRedirectCreate',
                             'variables': {'urlRedirect': {'path': src, 'target': target}},
                             'why': f'R6b fix P4: {why}.'})
        added += 1
    meta = new.get('_meta', {})
    if 'optional' in meta:
        moved = {o['variables']['urlRedirect']['path'] for o in meta['optional']}
        if moved <= {s for s, _t, _w in REDIRECTS}:
            del meta['optional']
    notes = meta.get('notes', [])
    for i, note in enumerate(notes):
        if note.startswith(OLD_DEAD_LINKS_NOTE):
            notes[i] = NEW_DEAD_LINKS_NOTE
    if new != data:
        report.append((path, f'P4: {added} redirect item(s) added (the optional life-saved-160 one moved into items)'))
        yield path, new


def patch_contact(root, report):
    path = os.path.join(root, 'pages', 'contact-us.json')
    data = load(path)
    new = json.loads(json.dumps(data))
    page = new['variables']['page']
    if page.get('templateSuffix') is not None:
        page['templateSuffix'] = None
        new['_meta']['template'] = ('page.json (default, templateSuffix null): exactly like live, which shows this content '
                                    'without a form (R6b fix P8). PLAN Q2: set "contact" only if the merchant wants the '
                                    'native contact form below the content.')
        report.append((path, 'P8: templateSuffix "contact" -> null (default page template, as on live; PLAN Q2)'))
        yield path, new


ITEMS = {'P2': patch_articles, 'P3': patch_blogs, 'P4': patch_redirects, 'P8': patch_contact}


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--tomorrow', default=TOMORROW)
    g = ap.add_mutually_exclusive_group()
    g.add_argument('--apply', action='store_true', help='write the changes into --tomorrow')
    g.add_argument('--out', help='copy --tomorrow to this new directory and patch the copy')
    ap.add_argument('--skip', action='append', default=[], help='item to leave out: P2 (includes P10), P3, P4, P8')
    args = ap.parse_args(argv)
    root = args.tomorrow
    if args.out:
        if os.path.exists(args.out):
            sys.exit(f'{args.out} exists; give a new directory')
        shutil.copytree(root, args.out)
        root = args.out
    report, changes = [], []
    for item, fn in ITEMS.items():
        if item in args.skip:
            continue
        changes += list(fn(root, report))
    for path, data in changes:
        json.loads(dump(data))  # still valid JSON
        if args.apply or args.out:
            with open(path, 'w', encoding='utf-8', newline='\n') as fh:
                fh.write(dump(data))
    mode = 'applied to' if (args.apply or args.out) else 'dry run (nothing written) for'
    print(f'{len(changes)} file(s) {mode} {root}')
    for path, what in report:
        print(f'  {os.path.relpath(path, root)}: {what}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
