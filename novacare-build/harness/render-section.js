#!/usr/bin/env node
'use strict';
// Renders ONE section in isolation (inside layout/theme.liquid, with a page context) so a builder can
// screenshot just that section. Run `node harness/render-section.js --help` for usage.
const fs = require('fs');
const path = require('path');
const { Harness } = require('./lib/theme');
const { HARNESS_DIR, parseArgs, takeWarnings, readJsonFile, parseJsonLoose } = require('./lib/util');

const USAGE = `Usage: node harness/render-section.js --section <name> [--settings <json file>] [options]

  --section <name>     section file name without .liquid (sections/<name>.liquid)
  --settings <file>    JSON with the section data, either
                         { "settings": {...}, "blocks": { "<id>": { "type": "...", "settings": {...} } }, "block_order": [...] }
                         (exactly what a JSON template holds for one section; "blocks" may also be an array), or
                         a flat object of settings { "heading": "...", "image": "shopify://shop_images/x.jpg" }.
                       Inline JSON also works: --settings '{"heading":"Hi"}'. Without --settings the first preset
                       (or the schema "default") is used; schema defaults fill every missing setting.
  --preset             start from the preset and overlay --settings on it (settings merged, blocks replaced if given)
  --from <tpl>:<key>   take the data of section <key> from templates/<tpl>.json (or sections/<group>.json with
                       --from header-group:<key>); --settings then overlays it like --preset
  --template <name>    page context (default: index), e.g. product, collection, cart, article
  --handle <h>         product / collection / page / blog handle for that context (default: main product, all ...)
  --article <b/h>      article for --template article
  --variant <id>       selected variant for --template product
  --cart <state>       empty | device1 | device2gifts (default: empty)
  --missing-gifts      only the main product exists in all_products
  --key <k>            section key: DOM id becomes shopify-section-template--1__<k> (default: <name> with - -> _)
  --no-groups          skip header-group / footer-group (section alone between <body> tags)
  --no-layout          skip layout/theme.liquid too (minimal shell with base.css + global.js)
  --out <file>         default: harness/out/section--<name>[--<template>][--<handle>].html
  --theme <dir>        theme root (default: /home/user/test/novacare-theme)
  --strict             exit code 2 when there are warnings
  --quiet              print only errors

Prints the output file and the DOM id; screenshot only the section with
  node harness/shoot.js --url <out.html> --selector '#shopify-section-template--1__<key>'`;

function slug(s) {
  return String(s).replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '');
}

function readSettingsArg(arg) {
  if (/^\s*[{[]/.test(arg)) return parseJsonLoose(arg, '--settings');
  const file = path.resolve(arg);
  if (!fs.existsSync(file)) throw new Error(`--settings file not found: ${file}`);
  return readJsonFile(file);
}

// Accepts section data or flat settings; returns { settings, blocks, block_order } (+ type when given).
function normalizeData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('--settings must be a JSON object');
  const isSectionData = ['settings', 'blocks', 'block_order'].some((k) => k in raw);
  const data = isSectionData ? { ...raw } : { settings: raw };
  data.settings = data.settings || {};
  if (Array.isArray(data.blocks)) {
    const obj = {};
    const order = [];
    data.blocks.forEach((b, i) => {
      const id = b.id || `${b.type}_${i + 1}`;
      obj[id] = { type: b.type, settings: b.settings || {}, ...(b.disabled ? { disabled: true } : {}) };
      order.push(id);
    });
    data.blocks = obj;
    data.block_order = data.block_order || order;
  }
  if (data.blocks && !data.block_order) data.block_order = Object.keys(data.blocks);
  return data;
}

function fromTemplate(h, spec) {
  const m = String(spec).match(/^(.+):([^:]+)$/);
  if (!m) throw new Error('--from expects <template>:<section key>, e.g. --from product:main or --from header-group:header');
  const [, tpl, key] = m;
  const candidates = [path.join(h.themeDir, 'templates', `${tpl}.json`), path.join(h.themeDir, 'sections', `${tpl}.json`)];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) throw new Error(`--from: neither templates/${tpl}.json nor sections/${tpl}.json exists`);
  const json = parseJsonLoose(fs.readFileSync(file, 'utf8'), path.relative(h.themeDir, file));
  const data = json.sections && json.sections[key];
  if (!data) throw new Error(`--from: ${path.relative(h.themeDir, file)} has no section "${key}" (keys: ${Object.keys(json.sections || {}).join(', ')})`);
  return { data: JSON.parse(JSON.stringify(data)), key };
}

async function main() {
  const args = parseArgs(process.argv.slice(2), ['missing-gifts', 'no-layout', 'no-groups', 'preset', 'help', 'quiet', 'strict']);
  if (args.help || args.h) {
    console.log(USAGE);
    return 0;
  }
  const h = await new Harness({ themeDir: args.theme, missingGifts: !!args['missing-gifts'] }).init();
  let base = null;
  let key = typeof args.key === 'string' ? args.key : null;
  let type = typeof args.section === 'string' ? args.section.replace(/^.*sections\//, '').replace(/\.liquid$/, '') : null;
  if (typeof args.from === 'string') {
    const f = fromTemplate(h, args.from);
    base = f.data;
    key = key || f.key;
    type = type || f.data.type;
  }
  let given = typeof args.settings === 'string' ? normalizeData(readSettingsArg(args.settings)) : null;
  if (given && given.type) {
    type = type || given.type;
    delete given.type;
  }
  if (!type) {
    console.error(`--section is required\n\n${USAGE}`);
    return 1;
  }
  const sectionFile = path.join(h.themeDir, 'sections', `${type}.liquid`);
  if (!fs.existsSync(sectionFile)) {
    const dir = path.join(h.themeDir, 'sections');
    const list = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.liquid')).map((f) => f.slice(0, -7)) : [];
    throw new Error(`sections/${type}.liquid not found in ${h.themeDir}. Available: ${list.join(', ') || '(none)'}`);
  }
  if (args.preset && !base) {
    const { schema } = h.sectionSource(type, `section ${type}`);
    base = h.presetData(schema, type);
  }
  let data;
  if (base && given) {
    data = { ...base, settings: { ...(base.settings || {}), ...given.settings } };
    if (given.blocks) {
      data.blocks = given.blocks;
      data.block_order = given.block_order;
    }
  } else data = given || base || null; // null -> preset/default inside the harness

  const template = typeof args.template === 'string' ? args.template : 'index';
  const opts = {
    type,
    data,
    template,
    key: key || type.replace(/-/g, '_'),
    handle: typeof args.handle === 'string' ? args.handle : undefined,
    article: typeof args.article === 'string' ? args.article : undefined,
    variant: args.variant != null && args.variant !== true ? String(args.variant) : undefined,
    cart: typeof args.cart === 'string' ? args.cart : 'empty',
    noGroups: !!args['no-groups'],
    noLayout: !!args['no-layout'],
  };
  const t0 = Date.now();
  const res = await h.renderIsolatedSection(opts);
  let name = `section--${slug(type)}`;
  if (template !== 'index') name += `--${slug(template.replace(/\//g, '__'))}`;
  if (opts.handle) name += `--${slug(opts.handle)}`;
  if (opts.cart !== 'empty') name += `--cart-${slug(opts.cart)}`;
  const out = args.out ? path.resolve(args.out) : path.join(HARNESS_DIR, 'out', `${name}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, res.html);
  const domId = `shopify-section-template--1__${opts.key}`;
  if (!args.quiet) {
    console.log(`rendered section ${type} (${data ? 'given data' : 'preset/default data'}, context ${template}${opts.handle ? ` ${opts.handle}` : ''}) in ${Date.now() - t0} ms -> ${out} (${Math.round(res.html.length / 1024)} KB)`);
    console.log(`dom id: #${domId}`);
    const rel = path.relative(process.cwd(), out);
    console.log(`shoot:  node harness/shoot.js --url ${rel && !rel.startsWith('..') ? rel : out} --selector '#${domId}' [--mobile]`);
  }
  const w = takeWarnings();
  if (w.length && !args.quiet) console.error(`warnings (${w.length}):\n  - ${w.join('\n  - ')}`);
  return args.strict && w.length ? 2 : 0;
}

if (require.main === module) {
  main()
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error(`ERROR: ${e.message}`);
      if (process.env.HARNESS_DEBUG) console.error(e.stack);
      const w = takeWarnings();
      if (w.length) console.error(`warnings (${w.length}):\n  - ${w.join('\n  - ')}`);
      process.exit(1);
    });
}

module.exports = { normalizeData };
