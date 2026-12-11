#!/usr/bin/env python3
"""Package novacare-theme/ as a Shopify theme ZIP and check the result.

The theme folders sit at the root of the ZIP (layout/, config/, sections/, ...), which is what
Online Store > Themes > Add theme > Upload zip file expects. Hidden files and anything outside the
theme folders are left out. The ZIP is then extracted to a temporary folder and validated again with
validate_theme.py, so what gets checked is exactly what gets uploaded.

Usage: python3 package_theme.py [--out novacare-build/dist/<name>.zip]
"""
import os
import subprocess
import sys
import tempfile
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.dirname(HERE)
THEME = os.path.join(os.path.dirname(BUILD), 'novacare-theme')
DIRS = ['layout', 'config', 'locales', 'sections', 'snippets', 'blocks', 'templates', 'assets']
LIMIT = 50 * 1024 * 1024


def main(argv):
    out = os.path.join(BUILD, 'dist', 'novacare-theme.zip')
    if '--out' in argv:
        out = os.path.abspath(argv[argv.index('--out') + 1])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    tmp_out = out + '.tmp'
    count = 0
    with zipfile.ZipFile(tmp_out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for d in DIRS:
            base = os.path.join(THEME, d)
            if not os.path.isdir(base):
                continue
            files = []
            for root, dirs, fnames in os.walk(base):
                dirs[:] = sorted(x for x in dirs if not x.startswith('.'))
                for fn in sorted(fnames):
                    if fn.startswith('.') or fn.endswith(('~', '.tmp', '.lock', '.orig', '.bak')):
                        continue
                    files.append(os.path.join(root, fn))
            if not files:
                continue
            for p in files:
                arc = os.path.relpath(p, THEME).replace(os.sep, '/')
                z.write(p, arc)
                count += 1
    os.replace(tmp_out, out)
    size = os.path.getsize(out)
    print(f'wrote {out}: {count} files, {size / 1048576:.2f} MB')
    if size > LIMIT:
        print('ERROR: the ZIP is over the 50 MB upload limit')
        return 1
    with zipfile.ZipFile(out) as z:
        bad = z.testzip()
        if bad:
            print(f'ERROR: corrupt entry {bad}')
            return 1
        tops = sorted({n.split('/')[0] for n in z.namelist()})
        print('top-level folders:', ', '.join(tops))
        if 'layout' not in tops or 'layout/theme.liquid' not in z.namelist():
            print('ERROR: layout/theme.liquid missing at the ZIP root')
            return 1
        with tempfile.TemporaryDirectory() as td:
            z.extractall(td)
            r = subprocess.run([sys.executable, os.path.join(HERE, 'validate_theme.py'), td, '--quiet'],
                               capture_output=True, text=True)
            print('validation of the extracted ZIP:', r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr)
            if r.returncode:
                return r.returncode
            # Strict parse with the Liquid gem (the parser Shopify's is built on), if Ruby and the gem are here.
            try:
                p = subprocess.run(['ruby', os.path.join(HERE, 'liquid_parse_check.rb'), td],
                                   capture_output=True, text=True)
            except FileNotFoundError:
                print('strict Liquid parse: skipped (no ruby; `gem install liquid` to enable)')
                return 0
            if 'cannot load such file' in p.stderr:
                print('strict Liquid parse: skipped (`gem install liquid` to enable)')
                return 0
            print('strict Liquid parse of the extracted ZIP:', '\n'.join(p.stdout.strip().splitlines()))
            return p.returncode


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
