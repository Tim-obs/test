"""Validate every JSON file under tomorrow/ (json.load) and list the placeholders each payload needs.

Checks: parses; no live-domain URL inside payload sections (only support@novacareus.com allowed); lists
<<GID:...>> placeholders (ids learnt tomorrow) and <<SOURCE:...>> placeholders (values read from the source store
in S3). Run: python3 -I validate.py
"""
import sys, json, glob, re, os, collections

ROOT = '/home/user/test/novacare-build/tomorrow'
PH = re.compile(r'<<(?:GID|SOURCE):[^>]+>>')


def strip_meta(x):
    if isinstance(x, dict):
        return {k: strip_meta(v) for k, v in x.items() if not k.startswith('_')}
    if isinstance(x, list):
        return [strip_meta(v) for v in x]
    return x


def main():
    files = sorted(glob.glob(ROOT + '/**/*.json', recursive=True))
    bad, placeholders, counts = [], collections.Counter(), collections.Counter()
    for f in files:
        rel = os.path.relpath(f, ROOT)
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception as e:  # noqa
            bad.append((rel, 'JSON ERROR %s' % e))
            continue
        counts[rel.split('/')[0] if '/' in rel else rel] += 1
        payload = json.dumps(strip_meta(d), ensure_ascii=False)
        hits = [m for m in re.findall(r'[\w.@-]*novacareus\.com[^"\s<>]*', payload) if not m.startswith('support@')]
        if hits:
            bad.append((rel, 'live domain in payload: %s' % hits[:3]))
        for p in set(PH.findall(payload)):
            placeholders[p] += 1
    print('JSON files: %d  %s' % (len(files), dict(counts)))
    print('problems: %d' % len(bad))
    for b in bad:
        print('  ', b)
    n_src = sum(1 for p in placeholders if p.startswith('<<SOURCE:'))
    print('distinct placeholders: %d (%d GID, %d SOURCE values to fill in S3)'
          % (len(placeholders), len(placeholders) - n_src, n_src))
    for p, c in sorted(placeholders.items()):
        print('  %-75s used in %d file(s)' % (p, c))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
