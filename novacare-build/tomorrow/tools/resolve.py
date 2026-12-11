"""Replace <<GID:...>> and <<SOURCE:...>> placeholders in one payload file and print the GraphQL variables.

Usage: python3 -I resolve.py <payload.json> <ids.json> [json-path]
  ids.json   : {"<<GID:product:adult-mask-child-mask>>": "gid://shopify/Product/123", ...} (built tomorrow from
               the lookup queries / mutation results; keep it in tomorrow/ids.json).
               <<SOURCE:<field>:<handle>:<variant>>> placeholders are VALUES read from the source store in S3
               (e.g. "<<SOURCE:price:novacare-2-in-1-day-night-anti-glare-visor:2 Visors>>": "<the price in the
               source Products answer>"). Map one to JSON null when the source has no value (e.g. no compare-at
               price): the whole string becomes null.
  json-path  : optional dotted path inside the payload (default "variables"), e.g. "media.preferred_attach_existing.variables"
Exits 2 and lists them if any placeholder is left unresolved. Never sends anything anywhere.
"""
import sys, json, re

PH = re.compile(r'<<(?:GID|SOURCE):[^>]+>>')
WHOLE = re.compile(r'"(<<(?:GID|SOURCE):[^>]+>>)"')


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
    # A string that is exactly one placeholder mapped to null becomes JSON null.
    text = WHOLE.sub(lambda m: 'null' if m.group(1) in ids and ids[m.group(1)] is None else m.group(0), text)
    # Every other mapped placeholder is replaced inside its string (JSON-escaped).
    text = PH.sub(lambda m: (json.dumps(str(ids[m.group(0)]), ensure_ascii=False)[1:-1]
                             if ids.get(m.group(0)) is not None else m.group(0)), text)
    missing = sorted(set(PH.findall(text)))
    if missing:
        print('UNRESOLVED: ' + ', '.join(missing), file=sys.stderr)
        return 2
    print(json.dumps(json.loads(text), ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
