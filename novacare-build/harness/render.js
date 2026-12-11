#!/usr/bin/env node
'use strict';
// Renders a theme template offline the way Shopify does (JSON template -> sections -> section groups -> layout).
// Run `node harness/render.js --help` for usage.
const fs = require('fs');
const path = require('path');
const { Harness } = require('./lib/theme');
const { HARNESS_DIR, parseArgs, takeWarnings, readJsonFile } = require('./lib/util');

const USAGE = `Usage: node harness/render.js --template <name> [options]

  --template <name>    index | product | product.<suffix> | collection | list-collections | cart | page |
                       page.contact | page.<suffix> | blog | article | search | 404 | password | gift_card |
                       customers/login | customers/register | customers/account ...   (default: index)
  --handle <h>         product / collection / page / blog handle (defaults: main product, all, about-us
                       (or the page whose template_suffix matches), news)
  --article <b/h>      article as <blog handle>/<article handle> (default: newest news article)
  --variant <id>       selected variant for product templates (like ?variant=<id>)
  --cart <state>       empty | device1 | device2gifts | giftCharged | pouchMix   (default: empty)
  --discounts <mode>   props | none | bxgy | bxgy-reverse: automatic-discount simulation (lib/cart.js; default: the
                       cart state's own "discounts", else props)
  --cart-json <file>   cart lines [{ "variant_id": ..., "quantity": ..., "properties": {...} }] instead of --cart
  --missing-gifts      simulate Nova today: only the main product exists (all_products['x'] -> nil)
  --q <terms>          search terms for --template search (default: "novacare"; "" = no search performed)
  --page <n>           current page for {% paginate %}
  --path <url>         override request.path / canonical path
  --out <file>         output HTML (default: harness/out/<template>[--<handle>][--cart-<state>].html)
  --theme <dir>        theme root (default: /home/user/test/novacare-theme)
  --no-layout          output only the template content in a minimal HTML shell (base.css + global.js)
  --no-groups          skip {% sections 'header-group' %} / footer-group (header/footer)
  --all                render every template in <theme>/templates into harness/out (smoke test)
  --eval '<liquid>'    print the output of a Liquid string rendered in the page context (no file written),
                       e.g. --eval "{{ product.price | money }} {{ 'cart.title' | t }}" --template product
  --strict             exit code 2 when there are warnings
  --quiet              print only errors

Prints the output file, the section ids rendered and de-duplicated warnings.
View the result: node harness/serve.js, then http://127.0.0.1:8787/<file name>.html`;

function slug(s) {
  return String(s).replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '');
}

function defaultOut(opts) {
  let name = slug(opts.template.replace(/\//g, '__'));
  if (opts.handle) name += `--${slug(opts.handle)}`;
  if (opts.article) name += `--${slug(opts.article.replace(/\//g, '__'))}`;
  if (opts.cart && opts.cart !== 'empty') name += `--cart-${slug(opts.cart)}`;
  if (opts.discounts) name += `--discounts-${slug(opts.discounts)}`;
  if (opts.missingGifts) name += '--missing-gifts';
  return path.join(HARNESS_DIR, 'out', `${name}.html`);
}

function writeOut(file, html) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function viewUrl(file) {
  const rel = path.relative(path.join(HARNESS_DIR, 'out'), file);
  return rel.startsWith('..') ? null : `http://127.0.0.1:8787/${rel.split(path.sep).join('/')}`;
}

async function renderOne(h, opts, args) {
  const t0 = Date.now();
  const res = await h.renderPage(opts);
  const out = args.out ? path.resolve(args.out) : defaultOut(opts);
  writeOut(out, res.html);
  const secs = res.state.sectionsRendered;
  return { out, ms: Date.now() - t0, bytes: res.html.length, layout: res.layout, template: res.template, sections: secs };
}

function printWarnings(quiet) {
  const w = takeWarnings();
  if (w.length && !quiet) console.error(`warnings (${w.length}):\n  - ${w.join('\n  - ')}`);
  return w.length;
}

async function main() {
  const args = parseArgs(process.argv.slice(2), ['missing-gifts', 'no-layout', 'no-groups', 'all', 'help', 'quiet', 'strict']);
  if (args.help || args.h) {
    console.log(USAGE);
    return 0;
  }
  const h = await new Harness({ themeDir: args.theme, missingGifts: !!args['missing-gifts'] }).init();
  const base = {
    handle: typeof args.handle === 'string' ? args.handle : undefined,
    article: typeof args.article === 'string' ? args.article : undefined,
    variant: args.variant != null && args.variant !== true ? String(args.variant) : undefined,
    cart: typeof args.cart === 'string' ? args.cart : 'empty',
    cartLines: args['cart-json'] ? readJsonFile(path.resolve(args['cart-json'])) : undefined,
    discounts: typeof args.discounts === 'string' ? args.discounts : undefined,
    q: args.q === true ? '' : args.q,
    page: args.page,
    path: typeof args.path === 'string' ? args.path : undefined,
    noLayout: !!args['no-layout'],
    noGroups: !!args['no-groups'],
    missingGifts: !!args['missing-gifts'],
  };
  if (base.cartLines) base.cart = 'custom';

  if (args.all) {
    const list = h.listTemplates();
    if (!list.length) {
      console.error(`no templates in ${path.join(h.themeDir, 'templates')}`);
      return 1;
    }
    let failed = 0;
    for (const template of list) {
      const opts = { ...base, template, handle: undefined, article: undefined };
      try {
        const r = await renderOne(h, opts, {});
        console.log(`ok    ${template.padEnd(28)} ${String(r.sections.length).padStart(2)} sections ${String(Math.round(r.bytes / 1024)).padStart(5)} KB ${String(r.ms).padStart(5)} ms  ${path.relative(process.cwd(), r.out)}`);
      } catch (e) {
        failed++;
        console.log(`FAIL  ${template.padEnd(28)} ${String(e.message).split('\n').join('\n      ')}`);
      }
    }
    const nw = printWarnings(args.quiet);
    console.log(`\n${list.length - failed}/${list.length} templates rendered`);
    return failed ? 1 : args.strict && nw ? 2 : 0;
  }

  const opts = { ...base, template: typeof args.template === 'string' ? args.template : 'index' };
  if (typeof args.eval === 'string') {
    // Quick check of a Liquid snippet in a page context, e.g. --eval "{{ 1999 | money }}" --template product
    console.log(await h.renderString(args.eval, opts));
    printWarnings(args.quiet);
    return 0;
  }
  const r = await renderOne(h, opts, args);
  if (!args.quiet) {
    console.log(`rendered ${r.template} (layout: ${r.layout || 'none'}) in ${r.ms} ms -> ${r.out} (${Math.round(r.bytes / 1024)} KB)`);
    if (r.sections.length) console.log(`sections: ${r.sections.map((s) => `${s.id} [${s.type}]`).join(', ')}`);
    const url = viewUrl(r.out);
    if (url) console.log(`view: ${url}   (needs: node harness/serve.js)`);
  }
  const nw = printWarnings(args.quiet);
  return args.strict && nw ? 2 : 0;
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

module.exports = { defaultOut };
