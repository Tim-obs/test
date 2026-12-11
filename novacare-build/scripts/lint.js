#!/usr/bin/env node
'use strict';
// Lints the theme with Shopify Theme Check (local install in tools/theme-check) plus a few NovaCare
// convention checks. Run `node scripts/lint.js --help` for usage.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BUILD_DIR = path.resolve(__dirname, '..');
const TC_DIR = path.join(BUILD_DIR, 'tools', 'theme-check');
const DEFAULT_THEME = '/home/user/test/novacare-theme';

const USAGE = `Usage: node scripts/lint.js [files or dirs ...] [--theme <dir>] [--strict] [--all] [--json] [--no-conventions]

  files/dirs        only report offenses in these files (paths relative to the theme root, absolute, or
                    relative to the current directory), e.g. sections/hero.liquid snippets/ templates/product.json
  --theme <dir>     theme root (default: ${DEFAULT_THEME})
  --strict          exit 1 on warnings too (default: exit 1 only on errors)
  --all             also print info-level suggestions
  --json            machine-readable output
  --no-conventions  skip the NovaCare convention checks (docs/CONVENTIONS.md) and run Theme Check only

Theme Check runs from ${path.relative(BUILD_DIR, TC_DIR)} (installed there with npm if missing; never globally).
Exit code: 0 clean, 1 errors (or warnings with --strict), 2 the linter itself failed.`;

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--theme') out.theme = argv[++i];
    else if (a.startsWith('--theme=')) out.theme = a.slice(8);
    else if (a.startsWith('--')) out[a.slice(2)] = true;
    else out._.push(a);
  }
  return out;
}

function loadThemeCheck() {
  const modDir = path.join(TC_DIR, 'node_modules', '@shopify', 'theme-check-node');
  if (!fs.existsSync(modDir)) {
    console.error(`installing @shopify/theme-check-node into ${TC_DIR} ...`);
    const r = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', TC_DIR, '@shopify/theme-check-node@^4'], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('npm install of @shopify/theme-check-node failed (see output above)');
  }
  return require(modDir);
}

// ------------------------------------------------------------------ NovaCare convention checks
function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, acc);
    else acc.push(f);
  }
  return acc;
}

function lineOf(src, index) {
  return src.slice(0, index).split('\n').length;
}

function conventionOffenses(root) {
  const out = [];
  const add = (file, line, severity, check, message) => out.push({ severity, check, file: path.relative(root, file), line, message });
  const files = ['layout', 'sections', 'snippets', 'templates', 'blocks', 'assets', 'config', 'locales'].flatMap((d) => walk(path.join(root, d)));
  // Sections rendered statically ({% section 'x' %}) or placed in a section group (sections/*.json) need no presets.
  const noPresetNeeded = new Set();
  for (const f of files) {
    const src = /\.(liquid|json)$/.test(f) ? fs.readFileSync(f, 'utf8') : '';
    if (f.endsWith('.liquid')) for (const m of src.matchAll(/\{%-?\s*section\s+['"]([^'"]+)['"]/g)) noPresetNeeded.add(m[1]);
    if (/[\\/]sections[\\/][^\\/]+\.json$/.test(f)) for (const m of src.matchAll(/"type"\s*:\s*"([^"]+)"/g)) noPresetNeeded.add(m[1]);
  }
  for (const file of files) {
    const ext = path.extname(file);
    if (!['.liquid', '.json', '.js', '.css'].includes(ext)) continue;
    const src = fs.readFileSync(file, 'utf8');
    let m;
    const oldDomain = /novacareus\.com/gi;
    while ((m = oldDomain.exec(src))) {
      const before = src.slice(Math.max(0, m.index - 8), m.index).toLowerCase();
      if (before.endsWith('support@')) continue; // the support address stays unchanged
      if (src.slice(Math.max(0, m.index - 22), m.index).toLowerCase().endsWith('trustpilot.com/review/')) continue; // the brand's existing Trustpilot profile (as live)
      add(file, lineOf(src, m.index), 'error', 'NovaOldDomain', 'old domain novacareus.com hardcoded: use relative URLs / routes (text says novahcare.us; only support@novacareus.com stays)');
    }
    if (ext === '.liquid') {
      const forbidden = /\{%-?\s*(include|stylesheet|javascript)\b/g;
      while ((m = forbidden.exec(src))) add(file, lineOf(src, m.index), 'error', 'NovaForbiddenTag', `{% ${m[1]} %} is not allowed (CONVENTIONS: use {% render %}, assets/*.css and assets/*.js)`);
      const rel = path.relative(root, file);
      if (/^sections\//.test(rel)) {
        const sm = src.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
        if (!sm) add(file, 1, 'warning', 'NovaSectionSchema', 'section has no {% schema %}');
        else {
          let schema = null;
          try {
            schema = JSON.parse(sm[1]);
          } catch (e) {
            add(file, lineOf(src, sm.index), 'error', 'NovaSectionSchema', `schema is not valid JSON: ${e.message}`);
          }
          const name = path.basename(file, '.liquid');
          if (schema && !name.startsWith('main-') && !schema.presets && !noPresetNeeded.has(name) && !(schema.enabled_on && schema.enabled_on.groups)) add(file, lineOf(src, sm.index), 'warning', 'NovaSectionPresets', 'non-main section without "presets" (CONVENTIONS: every non-main section has a presets entry)');
        }
      }
    }
    if (ext === '.json') {
      try {
        JSON.parse(src.replace(/^﻿/, '').replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
      } catch (e) {
        add(file, 1, 'error', 'NovaValidJSON', `invalid JSON: ${e.message}`);
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ main
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || args.h) {
    console.log(USAGE);
    return 0;
  }
  const root = path.resolve(args.theme || DEFAULT_THEME);
  if (!fs.existsSync(root)) throw new Error(`theme root not found: ${root}`);
  const filters = args._.map((f) => {
    const candidates = [path.resolve(root, f), path.resolve(f)];
    const hit = candidates.find((c) => fs.existsSync(c)) || candidates[0];
    return path.relative(root, hit).split(path.sep).join('/');
  });
  const tc = loadThemeCheck();
  const configPath = fs.existsSync(path.join(root, '.theme-check.yml')) ? path.join(root, '.theme-check.yml') : undefined;
  const result = await tc.themeCheckRun(root, configPath, () => {});
  const SEV = { 0: 'error', 1: 'warning', 2: 'info' };
  const prefix = `file://${root}/`;
  let offenses = (result.offenses || result).map((o) => ({
    severity: SEV[o.severity] || String(o.severity),
    check: o.check,
    file: decodeURIComponent(String(o.uri).replace(prefix, '')),
    line: o.start ? o.start.line + 1 : null,
    col: o.start ? o.start.character + 1 : null,
    message: o.message,
  }));
  if (!args['no-conventions']) offenses = offenses.concat(conventionOffenses(root));
  if (filters.length) offenses = offenses.filter((o) => filters.some((f) => f === '' || o.file === f || o.file.startsWith(f.replace(/\/?$/, '/'))));
  const rank = { error: 0, warning: 1, info: 2 };
  offenses.sort((a, b) => a.file.localeCompare(b.file) || rank[a.severity] - rank[b.severity] || (a.line || 0) - (b.line || 0));
  const counts = { error: 0, warning: 0, info: 0 };
  for (const o of offenses) counts[o.severity] = (counts[o.severity] || 0) + 1;
  const shown = offenses.filter((o) => args.all || o.severity !== 'info');
  if (args.json) console.log(JSON.stringify({ root, filters, counts, offenses: shown }, null, 1));
  else {
    let current = null;
    for (const o of shown) {
      if (o.file !== current) {
        current = o.file;
        console.log(current);
      }
      console.log(`  ${`${o.line || '?'}${o.col ? `:${o.col}` : ''}`.padEnd(8)} ${o.severity.padEnd(7)} ${o.check.padEnd(26)} ${String(o.message).replace(/\s+/g, ' ')}`);
    }
    const files = new Set(shown.map((o) => o.file)).size;
    console.log(`${shown.length ? '\n' : ''}${counts.error} error(s), ${counts.warning} warning(s)${args.all ? `, ${counts.info} info` : ''} in ${files} file(s)${filters.length ? ` [filter: ${filters.join(' ')}]` : ''} - ${root}`);
  }
  return counts.error || (args.strict && counts.warning) ? 1 : 0;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error(`lint failed: ${e.stack || e.message}`);
    process.exit(2);
  });
