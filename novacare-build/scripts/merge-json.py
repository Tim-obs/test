#!/usr/bin/env python3
"""Deep-merge a JSON fragment into a shared theme JSON file under an exclusive file lock.

Several builders add keys to the same shared files (locales/en.default.json, config/settings_data.json, ...).
Never rewrite those files by hand while other builders may be running: put your keys in a fragment file and run

    python3 /home/user/test/novacare-build/scripts/merge-json.py <target.json> <fragment.json> [--no-overwrite]

Objects are merged recursively; any other value in the fragment replaces the target's value
(with --no-overwrite, existing keys win). The target is created if missing. Output is pretty-printed
(2-space indent, UTF-8, trailing newline). Shopify locale/schema files must stay plain JSON (no comments).
"""
import fcntl
import json
import os
import sys
import tempfile


def merge(dst, src, overwrite):
    for k, v in src.items():
        if isinstance(v, dict) and isinstance(dst.get(k), dict):
            merge(dst[k], v, overwrite)
        elif overwrite or k not in dst:
            dst[k] = v
    return dst


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    overwrite = '--no-overwrite' not in sys.argv
    if len(args) != 2:
        print(__doc__)
        sys.exit(2)
    target, fragment = args
    with open(fragment, encoding='utf-8') as f:
        frag = json.load(f)
    # lock files live outside the theme so they never end up in the ZIP; they are never deleted (safe locking)
    lock_dir = '/tmp/claude-0/s/025389632190/scratchpad/locks'
    os.makedirs(lock_dir, exist_ok=True)
    lock_path = os.path.join(lock_dir, os.path.abspath(target).replace('/', '_') + '.lock')
    os.makedirs(os.path.dirname(os.path.abspath(target)), exist_ok=True)
    with open(lock_path, 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        data = {}
        if os.path.exists(target) and os.path.getsize(target) > 0:
            with open(target, encoding='utf-8') as f:
                data = json.load(f)
        merge(data, frag, overwrite)
        fd, tmp = tempfile.mkstemp(dir=os.path.dirname(os.path.abspath(target)), suffix='.tmp')
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write('\n')
        os.replace(tmp, target)
    print(f'merged {fragment} -> {target}')


if __name__ == '__main__':
    main()
