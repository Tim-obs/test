#!/usr/bin/env node
'use strict';
// Self-test of the harness against harness/test-theme (offline: images/fonts come from harness/cache).
//   node harness/test/run-tests.js [--shots]     (--shots also takes a Playwright screenshot + compare)
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PNG } = require('pngjs');
const { Harness } = require('../lib/theme');
const { takeWarnings, HARNESS_DIR } = require('../lib/util');
const { start } = require('../serve');
const { compare } = require('../compare');
const { normalizeData } = require('../render-section');
const { routeFor } = require('../lib/router');

const THEME = path.join(HARNESS_DIR, 'test-theme');
const MAIN = 'novacare-anti-choking-device';
const V1 = 68781809860844; // 1PCS $59.99
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-harness-test-'));

let H;
let HG; // --missing-gifts
const ev = (src, opts = { template: 'product' }) => H.renderString(src, opts);

// ------------------------------------------------------------------ filters & objects
test('money filters', async () => {
  assert.strictEqual(await ev('{{ product.price | money }}|{{ product.price | money_with_currency }}|{{ 6000 | money_without_trailing_zeros }}|{{ nil | money }}'), '$59.99|$59.99 USD|$60|');
});
test('t: interpolation, pluralization, missing key', async () => {
  assert.strictEqual(await ev("{{ 'cart.item_count' | t: count: 1 }}|{{ 'cart.item_count' | t: count: 3 }}|{{ 'nope.key' | t }}"), '1 item|3 items|translation missing: en.nope.key');
});
test('color filters and color settings', async () => {
  assert.strictEqual(await ev("{{ '#1F4F7A' | color_to_rgb }}|{{ '#1F4F7A' | color_modify: 'alpha', 0.5 }}|{{ settings.color_accent.red }}|{{ settings.color_accent.rgb }}|{{ settings.color_accent }}"), 'rgb(31, 79, 122)|rgba(31, 79, 122, 0.5)|228|228 87 46|#e4572e');
});
test('Ruby number semantics, handleize, json escaping', async () => {
  assert.strictEqual(await ev("{{ 7 | divided_by: 2 }}|{{ 7 | divided_by: 2.0 }}|{{ -7 | modulo: 3 }}|{{ 'NovaCare™ Device' | handleize }}|{{ '<x>' | json }}"), '3|3.5|2|novacare-device|"\\u003cx\\u003e"');
});
test('all_products: existing handle and missing handle -> nil', async () => {
  assert.strictEqual(await ev("{{ all_products['" + MAIN + "'].title }}|{{ all_products['does-not-exist'] == nil }}|{{ all_products['does-not-exist'] == blank }}"), 'Novacare Anti Choking Device|true|true');
});
test('missing-gifts mode: only the main product exists', async () => {
  const out = await HG.renderString("{{ all_products['novacare-emergency-access-pouch'] == nil }}|{{ all_products['" + MAIN + "'].handle }}", { template: 'product' });
  assert.strictEqual(out, 'true|' + MAIN);
});
test('product + variants mock data', async () => {
  const out = await ev("{{ product.variants.size }}|{% for v in product.variants %}{{ v.id }}:{{ v.option2 }}:{{ v.price | money }};{% endfor %}|{{ product.options | join: ',' }}|{{ product.options_with_values[1].values | join: ',' }}|{{ product.variants.first.title }}");
  assert.strictEqual(out, '3|68781809860844:1PCS:$59.99;68781809893612:2PCS:$119.98;68781809926380:3PCS:$169.97;|Specifications,quantity|1PCS,2PCS,3PCS|Automatic Anti Choking Device / 1PCS');
});
test('image_picker setting -> image object; image_url / image_tag', async () => {
  assert.strictEqual(await ev('{{ settings.logo.width }}x{{ settings.logo.height }}'), '500x500');
  const tag = await ev("{{ product.featured_image | image_url: width: 400 | image_tag: alt: 'A \"q\"', loading: 'lazy' }}");
  assert.match(tag, /^<img src="https:\/\/cdn\.shopify\.com\/s\/files\/1\/0868\/9988\/4268\/files\/[^"]+width=400" alt="A &quot;q&quot;" srcset="[^"]+ 352w, [^"]+ 400w" width="400" height="\d+" loading="lazy">$/);
});
test('structured_data returns JSON (ProductGroup for multi-variant product)', async () => {
  const json = JSON.parse(await ev('{{ product | structured_data }}'));
  assert.strictEqual(json['@type'], 'ProductGroup');
  assert.strictEqual(json.hasVariant.length, 3);
});
test('LiquidJS quirks fixed: undefined top-level `size` is nil; default keeps objects', async () => {
  assert.strictEqual(await ev("[{{ size }}|{{ size | default: 'medium' }}]"), '[|medium]');
  assert.strictEqual(await ev("{% assign i = product.featured_media.preview_image | default: product.featured_image %}{{ i.width }}|{{ nil | default: 'd' }}|{{ false | default: 'd', allow_false: true }}|{{ '' | default: 'd' }}|{{ 0 | default: 'd' }}"), '1080|d|false|d|0');
});
test('unknown filter and forbidden tag fail with a clear message', async () => {
  await assert.rejects(() => ev("{{ 'x' | bogus_filter }}"), /Unknown filter "bogus_filter"/);
  await assert.rejects(() => ev("{% include 'x' %}"), /\{% include %\} is forbidden/);
});
test('render tag: snippets do not see the caller scope (like Shopify)', async () => {
  fs.writeFileSync(path.join(THEME, 'snippets', '__probe.liquid'), '[{{ section.id }}|{{ v }}]');
  try {
    assert.strictEqual(await ev("{% assign v = 1 %}{% render '__probe' %}{% render '__probe', v: 2 %}", { template: 'product', scope: { section: { id: 'S' } } }), '[|][|2]');
  } finally {
    fs.unlinkSync(path.join(THEME, 'snippets', '__probe.liquid'));
  }
});

test('missing snippet / section: Shopify-style inline Liquid error + warning (page still renders)', async () => {
  takeWarnings();
  assert.strictEqual(await ev("{% render 'no-such-snippet' %}"), 'Liquid error: Could not find asset snippets/no-such-snippet.liquid');
  assert.strictEqual(await ev("{% section 'no-such-section' %}"), "Liquid error: Error in tag 'section' - 'no-such-section' is not a valid section type");
  const w = takeWarnings();
  assert.ok(w.some((x) => /snippets\/no-such-snippet\.liquid not found/.test(x)) && w.some((x) => /sections\/no-such-section\.liquid not found/.test(x)), w.join(' | '));
});

// ------------------------------------------------------------------ pages
test('index: section wrappers, groups, blocks, url settings, custom_css', async () => {
  const { html } = await H.renderPage({ template: 'index' });
  assert.match(html, /<section id="shopify-section-template--1__hero" class="shopify-section nc-section-hero">/);
  assert.match(html, /id="shopify-section-sections--1__header" class="shopify-section shopify-section-group-header-group/);
  assert.match(html, /id="shopify-section-sections--2__footer" class="shopify-section shopify-section-group-footer-group/);
  assert.match(html, /#shopify-section-template--1__hero[^{]*\{/); // custom_css scoped to the section
  assert.match(html, /href="\/products\/novacare-anti-choking-device"/); // shopify://products/... url setting
  const w = takeWarnings();
  assert.ok(w.some((x) => /b2/.test(x) || /does-not-exist|not found/i.test(x)), `expected a warning for the missing product link, got: ${w.join(' | ')}`);
});
test('product: form, selected variant via ?variant', async () => {
  const { html } = await H.renderPage({ template: 'product', variant: '68781809926380' });
  assert.match(html, /<form method="post" action="\/cart\/add"[^>]*>\s*<input type="hidden" name="form_type" value="product" \/><input type="hidden" name="utf8" value="✓" \/>/);
  assert.match(html, /value="68781809926380"[^>]*selected|selected[^>]*value="68781809926380"|name="id" value="68781809926380"/);
  takeWarnings();
});
test('cart device2gifts: 9 items, $0 gift lines, subtotal $119.98; missing-gifts drops gifts', async () => {
  const out = await H.renderString('{{ cart.item_count }}|{{ cart.items.size }}|{{ cart.total_price | money }}|{% for i in cart.items %}{% if i.final_line_price == 0 %}g{% endif %}{% endfor %}', { template: 'cart', cart: 'device2gifts' });
  assert.strictEqual(out, '9|5|$119.98|gggg');
  const out2 = await HG.renderString('{{ cart.items.size }}|{{ cart.total_price | money }}', { template: 'cart', cart: 'device2gifts' });
  assert.strictEqual(out2, '1|$119.98');
  takeWarnings();
});
test('every test-theme template renders', async () => {
  for (const t of H.listTemplates()) await H.renderPage({ template: t });
  takeWarnings();
});
test('paginate: collection page 2 of 3 (6 per page, 13 products)', async () => {
  const { html } = await H.renderPage({ template: 'collection', page: 2 });
  assert.match(html, /\?page=1/);
  assert.match(html, /\?page=3/);
  takeWarnings();
});
test('isolated section: preset data, DOM id, layout', async () => {
  const { html } = await H.renderIsolatedSection({ type: 'hero', template: 'index' });
  assert.match(html, /<section id="shopify-section-template--1__hero"/);
  assert.match(html, /<html/);
  const d = normalizeData({ blocks: [{ type: 'heading', settings: { text: 'X' } }, { type: 'text' }] });
  assert.deepStrictEqual(d.block_order, ['heading_1', 'text_2']);
  assert.deepStrictEqual(normalizeData({ heading: 'Hi' }), { settings: { heading: 'Hi' } });
  takeWarnings();
});
test('router: storefront paths -> templates', async () => {
  assert.deepStrictEqual(pick(routeFor(H, '/products/' + MAIN, {}), ['template', 'handle']), { template: 'product', handle: MAIN });
  assert.strictEqual(routeFor(H, '/collections/all', {}).template, 'collection');
  assert.strictEqual(routeFor(H, '/blogs/news', {}).template, 'blog');
  assert.strictEqual(routeFor(H, '/nope/x', {}).status, 404);
});

// ------------------------------------------------------------------ fake storefront server
test('serve.js: cart API, section rendering, product JSON', async () => {
  const srv = await start({ themeDir: THEME, outDir: tmp, cart: 'empty' });
  const j = async (p, init) => {
    const r = await fetch(srv.url + p, init);
    return { status: r.status, body: await r.json() };
  };
  const post = (p, body) => j(p, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
  try {
    assert.strictEqual((await j('/cart.js')).body.item_count, 0);
    const add = await post('/cart/add.js', { id: V1, quantity: 2, properties: { _note: 'x' } });
    assert.strictEqual(add.status, 200);
    assert.strictEqual(add.body.variant_id, V1);
    assert.strictEqual(add.body.quantity, 2);
    const bad = await post('/cart/add.js', { id: 123, quantity: 1 });
    assert.strictEqual(bad.status, 422);
    assert.strictEqual(bad.body.description, 'Cannot find variant');
    const gift = await post('/cart/add.js', { items: [{ id: 51510576939241, quantity: 1, properties: { _nc_gift: 'true' } }], sections: 'main-cart', sections_url: '/cart' });
    assert.strictEqual(gift.body.items[0].final_line_price, 0);
    const cart = (await j('/cart.js')).body;
    assert.strictEqual(cart.item_count, 3);
    assert.strictEqual(cart.total_price, 11998);
    const ch = await post('/cart/change.js', { line: 1, quantity: 0 });
    assert.strictEqual(ch.body.item_count, 1);
    assert.strictEqual((await post('/cart/change.js', { line: 9, quantity: 1 })).status, 400);
    const prod = await j('/products/' + MAIN + '.js');
    assert.strictEqual(prod.body.variants.length, 3);
    const sec = await fetch(srv.url + '/cart?section_id=template--1__main');
    assert.strictEqual(sec.status, 200);
    assert.match(await sec.text(), /^<div id="shopify-section-template--1__main" class="shopify-section">/);
    assert.strictEqual((await fetch(srv.url + '/cart?section_id=main-cart')).status, 200); // section file name (defaults)
    assert.strictEqual((await fetch(srv.url + '/cart?section_id=main')).status, 404); // bare key: 404 like Shopify
    const multi = await j('/?sections=sections--1__header,template--1__hero');
    assert.deepStrictEqual(Object.keys(multi.body), ['sections--1__header', 'template--1__hero']);
    const page = await fetch(srv.url + '/products/' + MAIN);
    assert.match(await page.text(), /shopify-section-template--1__main/);
    assert.strictEqual((await fetch(srv.url + '/pages/nope')).status, 404);
    assert.strictEqual((await fetch(srv.url + '/assets/../serve.js')).status === 200, false);
  } finally {
    await srv.close();
  }
  takeWarnings();
});

// ------------------------------------------------------------------ compare
test('compare.js: identical -> 0 %, changed block -> > 0 %, different widths', async () => {
  const mk = (w, h, paint) => {
    const p = new PNG({ width: w, height: h });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b] = paint(x, y);
      p.data[i] = r;
      p.data[i + 1] = g;
      p.data[i + 2] = b;
      p.data[i + 3] = 255;
    }
    return PNG.sync.write(p);
  };
  const a = path.join(tmp, 'a.png');
  const b = path.join(tmp, 'b.png');
  const c = path.join(tmp, 'c.png');
  fs.writeFileSync(a, mk(200, 300, () => [255, 255, 255]));
  fs.writeFileSync(b, mk(200, 300, (x, y) => (y < 30 ? [0, 0, 0] : [255, 255, 255])));
  fs.writeFileSync(c, mk(400, 640, () => [255, 255, 255]));
  assert.strictEqual(compare(a, a, { out: path.join(tmp, 'aa.png') }).diff_pct, 0);
  const s = compare(a, b, { out: path.join(tmp, 'ab.png') });
  assert.ok(Math.abs(s.diff_pct - 10) < 0.5, `expected ~10 %, got ${s.diff_pct}`);
  assert.strictEqual(s.worst_bands[0].y0, 0);
  const s2 = compare(a, c, { out: path.join(tmp, 'ac.png') });
  assert.strictEqual(s2.compared_width, 200);
  assert.strictEqual(s2.height_b, 320);
  assert.strictEqual(s2.diff_pct, 0);
});

if (process.argv.includes('--shots')) {
  test('shoot.js + compare.js on the test theme (Playwright)', async () => {
    const { shoot } = require('../shoot');
    const d = await shoot({ url: '/', theme: THEME, out: path.join(tmp, 'd.png'), full: true });
    const m = await shoot({ url: '/', theme: THEME, out: path.join(tmp, 'm.png'), mobile: true, full: true });
    assert.strictEqual(d.width, 1440);
    assert.strictEqual(m.width, 390);
    assert.ok(!m.overflow, `mobile overflow: ${JSON.stringify(m.overflow)}`);
    const s = compare(d.out, m.out, { out: path.join(tmp, 'dm.png') });
    assert.ok(s.diff_pct > 0);
  });
}

function pick(o, keys) {
  return Object.fromEntries(keys.map((k) => [k, o[k]]));
}

(async () => {
  H = await new Harness({ themeDir: THEME }).init();
  HG = await new Harness({ themeDir: THEME, missingGifts: true }).init();
  let failed = 0;
  const t0 = Date.now();
  for (const t of tests) {
    try {
      await t.fn();
      console.log(`ok    ${t.name}`);
    } catch (e) {
      failed++;
      console.log(`FAIL  ${t.name}\n      ${String(e.stack || e.message).split('\n').slice(0, 6).join('\n      ')}`);
    }
  }
  takeWarnings();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${tests.length - failed}/${tests.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(failed ? 1 : 0);
})();
