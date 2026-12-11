"""Replace <<GID:...>> placeholders in one payload file with real ids and print the GraphQL variables.

Usage: python3 -I resolve.py <payload.json> <ids.json> [json-path]
  ids.json   : {"<<GID:product:adult-mask-child-mask>>": "gid://shopify/Product/123", ...} (built tomorrow from
               the lookup queries / mutation results; keep it in tomorrow/ids.json)
  json-path  : optional dotted path inside the payload (default "variables"), e.g. "media.preferred_attach_existing.variables"
Exits 2 and lists them if any placeholder is left unresolved. Never sends anything anywhere.
"""
import sys, json, re

PH = re.compile(r'<<GID:[^>]+>>')


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    payload = json.load(open(sys.argv[1], encoding='utf-8'))
    ids = json.load(open(sys.argv[2], encoding='utf-8'))
    node = payload
    for part in (sys.argv[3] if len(sys.argv) > 3 else 'variables').split('.'):
        node = node[int(part)] if isinstance(node, list) else node[part]
    text = json.dumps(node, ensure_ascii=False)
    missing = sorted(set(p for p in PH.findall(text) if p not in ids))
    text = PH.sub(lambda m: ids.get(m.group(0), m.group(0)), text)
    if missing:
        print('UNRESOLVED: ' + ', '.join(missing), file=sys.stderr)
        return 2
    print(json.dumps(json.loads(text), ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
