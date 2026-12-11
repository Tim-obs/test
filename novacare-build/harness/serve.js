#!/usr/bin/env node
'use strict';
// Local preview server for the harness:
//   /<file>.html (or /out/<file>.html)   pre-rendered pages from harness/out (render.js output)
//   /assets/<file>                        the theme's assets directory
//   /cart.js /cart/add.js /cart/change.js /cart/update.js /cart/clear.js   fake Ajax Cart API (in-memory cart)
//   /products/<handle>.js | .json         product JSON from the mock store
//   /, /products/<h>, /collections/<h>, /cart, /pages/<h>, /blogs/<b>[/<a>], /search?q=  live render of the
//                                         storefront URL with the CURRENT in-memory cart (?variant=, ?page=, ?view=)
//   ?section_id=<id> / ?sections=a,b      Section Rendering API on any storefront URL
//   /search/suggest(.json)  /recommendations/products(.json)
//   /__harness/                           index of pre-rendered pages and routes; /__harness/cart?state=device1 resets the cart
//                                         (&discounts=props|none|bxgy|bxgy-reverse picks the discount simulation, lib/cart.js)
// Usage: node harness/serve.js [--port 8787] [--host 127.0.0.1] [--theme <dir>] [--out-dir <dir>] [--cart <state>] [--discounts <mode>] [--missing-gifts]
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Harness } = require('./lib/theme');
const { MemoryCart, DISCOUNT_MODES } = require('./lib/cart');
const { routeFor } = require('./lib/router');
const { HARNESS_DIR, parseArgs, takeWarnings, escapeHtml, decodeEntities } = require('./lib/util');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.map': 'application/json; charset=utf-8',
};

// ------------------------------------------------------------------ request body parsing
function setDeep(obj, keyPath, value) {
  // keyPath like "properties[_nc_gift]" or "items[0][id]" or "updates[]"
  const parts = [];
  const m = keyPath.match(/^([^[\]]+)((?:\[[^\]]*\])*)$/);
  if (!m) {
    obj[keyPath] = value;
    return;
  }
  parts.push(m[1]);
  for (const x of m[2].matchAll(/\[([^\]]*)\]/g)) parts.push(x[1]);
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    const k = parts[i];
    const last = i === parts.length - 1;
    if (k === '') {
      // append
      if (!Array.isArray(cur.__arr)) Object.defineProperty(cur, '__arr', { value: [], enumerable: false, writable: true });
      if (last) cur.__arr.push(value);
      return;
    }
    if (last) cur[k] = value;
    else {
      if (parts[i + 1] === '') {
        if (!Array.isArray(cur[k])) cur[k] = [];
        if (i + 1 === parts.length - 1) {
          cur[k].push(value);
          return;
        }
      }
      if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {};
      cur = cur[k];
    }
  }
}

function normalizeArrays(v) {
  if (Array.isArray(v)) return v.map(normalizeArrays);
  if (v && typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length && keys.every((k) => /^\d+$/.test(k))) return keys.sort((a, b) => a - b).map((k) => normalizeArrays(v[k]));
    const out = {};
    for (const k of keys) out[k] = normalizeArrays(v[k]);
    return out;
  }
  return v;
}

function pairsToObject(pairs) {
  const obj = {};
  for (const [k, v] of pairs) setDeep(obj, k, v);
  return normalizeArrays(obj);
}

function parseMultipart(buf, boundary) {
  const pairs = [];
  const text = buf.toString('latin1');
  for (const part of text.split(`--${boundary}`)) {
    const idx = part.indexOf('\r\n\r\n');
    if (idx < 0) continue;
    const head = part.slice(0, idx);
    const name = (head.match(/name="([^"]*)"/) || [])[1];
    if (name == null || /filename="/.test(head)) continue;
    const value = Buffer.from(part.slice(idx + 4).replace(/\r\n$/, ''), 'latin1').toString('utf8');
    pairs.push([name, value]);
  }
  return pairsToObject(pairs);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const buf = Buffer.concat(chunks);
  if (!buf.length) return {};
  const ct = String(req.headers['content-type'] || '');
  if (/application\/json/.test(ct)) {
    try {
      return JSON.parse(buf.toString('utf8'));
    } catch (e) {
      throw Object.assign(new Error(`invalid JSON body: ${e.message}`), { status: 400 });
    }
  }
  const bm = ct.match(/multipart\/form-data;\s*boundary=(?:"([^"]+)"|([^;]+))/i);
  if (bm) return parseMultipart(buf, bm[1] || bm[2]);
  return pairsToObject([...new URLSearchParams(buf.toString('utf8')).entries()]);
}

function queryObject(url) {
  return pairsToObject([...url.searchParams.entries()]);
}

function themeOfHtml(html) {
  const m = String(html).match(/<meta name="harness-theme" content="([^"]+)">/);
  return m ? decodeEntities(m[1]) : null;
}

// ------------------------------------------------------------------ server
function createServer(opts = {}) {
  const outDir = path.resolve(opts.outDir || path.join(HARNESS_DIR, 'out'));
  const state = { harness: null, cart: null, ready: null, log: opts.log !== false };

  async function ready() {
    if (!state.ready) {
      state.ready = (async () => {
        const h = await new Harness({ themeDir: opts.themeDir, missingGifts: !!opts.missingGifts, cache: false }).init();
        state.harness = h;
        resetCart(opts.cart || 'empty');
        return h;
      })();
    }
    return state.ready;
  }

  function resetCart(name, discounts) {
    const h = state.harness;
    const def = h.store.carts[name];
    if (!def) throw Object.assign(new Error(`unknown cart state "${name}" (available: ${Object.keys(h.store.carts).join(', ')})`), { status: 400 });
    const mode = discounts || opts.discounts || def.discounts || 'props';
    if (!DISCOUNT_MODES.includes(mode)) throw Object.assign(new Error(`unknown discounts mode "${mode}" (available: ${DISCOUNT_MODES.join(', ')})`), { status: 400 });
    state.cart = new MemoryCart(h.store, def.lines.filter((l) => h.store.variantsById.has(String(l.variant_id))), { discounts: mode });
  }

  const send = (res, status, body, type = 'text/plain; charset=utf-8', extra = {}) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', ...extra });
    res.end(body);
  };
  const sendJson = (res, status, obj) => send(res, status, JSON.stringify(obj), 'application/json; charset=utf-8');

  function sendFile(res, file, req) {
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) return send(res, 404, `Not found: ${path.basename(file)}`);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).pipe(res);
    });
  }

  function cartPageOpts() {
    return { cartLines: state.cart.lines, cartMeta: { note: state.cart.note, attributes: state.cart.attributes, discounts: state.cart.discounts } };
  }

  async function renderSections(ids, pageUrl) {
    const h = state.harness;
    const u = new URL(pageUrl || '/', 'http://x');
    const route = routeFor(h, u.pathname, queryObject(u)) || { template: 'index' };
    const out = {};
    for (const id of ids) {
      try {
        out[id] = await h.renderSectionById(id, { ...route, ...cartPageOpts() });
      } catch (e) {
        out[id] = null;
        console.error(`[serve] section ${id}: ${e.message}`);
      }
    }
    return out;
  }

  const listOf = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean);

  function cartError(res, e) {
    if (e.status === 404 || /Cannot find variant/.test(e.message)) return sendJson(res, 422, { status: 422, message: 'Cart Error', description: 'Cannot find variant' });
    if (e.status === 422) return sendJson(res, 422, { status: 422, message: 'Cart Error', description: e.message });
    return sendJson(res, e.status || 400, { status: 'bad_request', message: e.message, description: e.message });
  }

  async function handleCart(req, res, url) {
    const p = url.pathname.replace(/\/$/, '');
    const isJs = /\.js(on)?$/.test(p) || /application\/json/.test(String(req.headers.accept || ''));
    const body = req.method === 'POST' ? await readBody(req) : queryObject(url);
    const sectionIds = listOf(body.sections);
    const withSections = async (obj) => {
      if (sectionIds.length) obj.sections = await renderSections(sectionIds, body.sections_url || req.headers['x-sections-url'] || '/');
      return obj;
    };
    const cartJson = () => state.cart.get().toJSON();
    const endpoint = p.replace(/\.js(on)?$/, '');
    if (endpoint === '/cart' && req.method !== 'POST') return sendJson(res, 200, cartJson());
    if (req.method !== 'POST') return sendJson(res, 405, { status: 405, message: 'Method not allowed', description: `${endpoint} needs POST` });
    try {
      if (endpoint === '/cart/add') {
        const items = Array.isArray(body.items) ? body.items : [{ id: body.id, quantity: body.quantity, properties: body.properties, selling_plan: body.selling_plan }];
        for (const it of items) {
          const v = state.harness.store.variantsById.get(String(it.id || it.variant_id || ''));
          if (v && !v.available) throw Object.assign(new Error(`The product '${v.product.title}' is already sold out.`), { status: 422 });
        }
        const added = state.cart.add(items);
        if (!isJs) return send(res, 302, '', 'text/plain', { Location: '/cart' });
        const json = Array.isArray(body.items) ? { items: added.map((i) => i.toJSON()) } : added[0].toJSON();
        return sendJson(res, 200, await withSections(json));
      }
      if (endpoint === '/cart/change') {
        state.cart.change({ id: body.id, line: body.line, quantity: body.quantity, properties: body.properties });
        if (!isJs) return send(res, 302, '', 'text/plain', { Location: '/cart' });
        return sendJson(res, 200, await withSections(cartJson()));
      }
      if (endpoint === '/cart/update') {
        state.cart.update({ updates: body.updates, note: body.note, attributes: body.attributes });
        if (!isJs) return send(res, 302, '', 'text/plain', { Location: body.checkout != null ? '/checkout' : '/cart' });
        return sendJson(res, 200, await withSections(cartJson()));
      }
      if (endpoint === '/cart/clear') {
        state.cart.clear();
        return isJs ? sendJson(res, 200, await withSections(cartJson())) : send(res, 302, '', 'text/plain', { Location: '/cart' });
      }
      if (endpoint === '/cart') {
        // classic <form action="/cart"> post (updates[] + checkout button)
        state.cart.update({ updates: body.updates, note: body.note, attributes: body.attributes });
        return send(res, 302, '', 'text/plain', { Location: body.checkout != null ? '/checkout' : '/cart' });
      }
    } catch (e) {
      return cartError(res, e);
    }
    return sendJson(res, 404, { status: 404, message: 'Not found', description: `unknown cart endpoint ${p}` });
  }

  function productJs(prod) {
    return prod ? prod.toJSON() : null;
  }

  async function renderPage(req, res, url) {
    const h = state.harness;
    const q = queryObject(url);
    const route = routeFor(h, url.pathname, q);
    const pageOpts = { ...route, ...cartPageOpts(), query: q };
    if (q.section_id || q.sections) {
      if (q.section_id) {
        const html = await h.renderSectionById(String(q.section_id), pageOpts);
        if (html == null) return send(res, 404, `section ${q.section_id} not found`);
        return send(res, 200, html, MIME['.html']);
      }
      return sendJson(res, 200, await renderSections(listOf(q.sections), url.pathname + url.search));
    }
    const r = await h.renderPage(pageOpts);
    return send(res, route.status || 200, r.html, MIME['.html']);
  }

  function indexPage() {
    const files = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => f.endsWith('.html')).sort() : [];
    const h = state.harness;
    const routes = ['/', `/products/${h.store.meta.main_product_handle}`, '/collections/all', '/collections', '/cart', '/pages/about-us', '/pages/contact-us', '/blogs/news', '/blogs/saved-lives', '/search?q=choking', '/account/login', '/password'];
    return `<!doctype html><meta charset="utf-8"><title>harness</title><style>body{font:14px/1.5 system-ui;margin:2rem}code{background:#eee;padding:0 .3em}</style>
<h1>NovaCare preview harness</h1><p>Theme: <code>${escapeHtml(h.themeDir)}</code> &middot; cart lines: ${state.cart.lines.length} &middot; <a href="/__harness/cart?state=empty">empty cart</a> | <a href="/__harness/cart?state=device1">device1</a> | <a href="/__harness/cart?state=device2gifts">device2gifts</a></p>
<h2>Live routes (rendered on request with the in-memory cart)</h2><ul>${routes.map((r) => `<li><a href="${r}">${r}</a></li>`).join('')}</ul>
<h2>Pre-rendered (harness/out)</h2><ul>${files.map((f) => `<li><a href="/${encodeURIComponent(f)}">${escapeHtml(f)}</a></li>`).join('') || '<li>(none yet: node harness/render.js ...)</li>'}</ul>`;
  }

  // A pre-rendered harness/out/*.html file may come from another theme (e.g. --theme harness/test-theme):
  // its content_for_header carries <meta name="harness-theme">, and its asset requests (Referer) use that theme.
  const htmlThemeCache = new Map();
  function assetThemeFor(req) {
    const fallback = state.harness.themeDir;
    try {
      const ref = req.headers.referer ? decodeURIComponent(new URL(req.headers.referer).pathname) : '';
      if (!/\.html$/.test(ref)) return fallback;
      const rel = path.normalize(ref.replace(/^\/(out\/)?/, ''));
      if (rel.startsWith('..')) return fallback;
      const file = path.join(outDir, rel);
      const st = fs.statSync(file);
      let c = htmlThemeCache.get(file);
      if (!c || c.mtime !== st.mtimeMs) {
        c = { mtime: st.mtimeMs, theme: themeOfHtml(fs.readFileSync(file, 'utf8')) };
        htmlThemeCache.set(file, c);
      }
      return c.theme && fs.existsSync(path.join(c.theme, 'assets')) ? c.theme : fallback;
    } catch (e) {
      return fallback;
    }
  }

  const server = http.createServer(async (req, res) => {
    const t0 = Date.now();
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
      await ready();
      state.harness.reloadIfChanged();
      const p = decodeURIComponent(url.pathname);
      if (p.startsWith('/assets/')) {
        const rel = path.normalize(p.slice('/assets/'.length));
        if (rel.startsWith('..')) return send(res, 400, 'bad path');
        return sendFile(res, path.join(assetThemeFor(req), 'assets', rel), req);
      }
      if (/\.html$/.test(p) && !p.startsWith('/__harness')) {
        const rel = path.normalize(p.replace(/^\/(out\/)?/, ''));
        if (rel.startsWith('..')) return send(res, 400, 'bad path');
        return sendFile(res, path.join(outDir, rel), req);
      }
      if (p === '/__harness' || p === '/__harness/') return send(res, 200, indexPage(), MIME['.html']);
      if (p === '/__harness/cart') {
        resetCart(String(url.searchParams.get('state') || 'empty'), url.searchParams.get('discounts') || undefined);
        if (/text\/html/.test(String(req.headers.accept || ''))) return send(res, 302, '', 'text/plain', { Location: '/__harness/' });
        return sendJson(res, 200, state.cart.get().toJSON());
      }
      if (p === '/favicon.ico') return send(res, 204, '');
      if (/^\/cart(\/(add|change|update|clear))?(\.js(on)?)?\/?$/.test(p) && (req.method === 'POST' || /\.js(on)?$/.test(p))) return await handleCart(req, res, url);
      let m;
      if ((m = p.match(/^\/products\/([^/]+)\.(js|json)$/))) {
        const prod = state.harness.store.productsByHandle.get(m[1]);
        if (!prod) return sendJson(res, 404, { status: 404, message: 'Not found', description: `product ${m[1]} does not exist in the mock store` });
        return sendJson(res, 200, m[2] === 'js' ? productJs(prod) : { product: productJs(prod) });
      }
      if (/^\/search\/suggest(\.json)?$/.test(p)) {
        const q = url.searchParams.get('q') || '';
        if (url.searchParams.get('section_id')) {
          const html = await state.harness.renderSectionById(url.searchParams.get('section_id'), { template: 'search', predictiveQ: q, ...cartPageOpts() });
          return html == null ? send(res, 404, 'section not found') : send(res, 200, html, MIME['.html']);
        }
        const s = state.harness.buildSearch(q);
        const pick = (t) => s.results.filter((r) => r.object_type === t).slice(0, 4).map((r) => (t === 'product' ? r.toJSON() : { title: r.title, url: r.url, handle: r.handle }));
        return sendJson(res, 200, { resources: { results: { products: pick('product'), collections: [], pages: pick('page'), articles: pick('article'), queries: [] } } });
      }
      if (/^\/recommendations\/products(\.json)?$/.test(p)) {
        const pid = String(url.searchParams.get('product_id') || '');
        const limit = parseInt(url.searchParams.get('limit'), 10) || 4;
        const all = state.harness.store.products;
        const prods = all.filter((x) => String(x.id) !== pid).slice(0, limit);
        if (url.searchParams.get('section_id')) {
          const base = all.find((x) => String(x.id) === pid);
          const html = await state.harness.renderSectionById(url.searchParams.get('section_id'), { template: 'product', handle: base ? base.handle : undefined, recommendations: url.searchParams.get('intent') || 'related', ...cartPageOpts() });
          return html == null ? send(res, 404, 'section not found') : send(res, 200, html, MIME['.html']);
        }
        return sendJson(res, 200, { intent: url.searchParams.get('intent') || 'related', products: prods.map((x) => x.toJSON()) });
      }
      if (p === '/checkout' || p.startsWith('/checkouts/')) return send(res, 200, '<!doctype html><meta charset="utf-8"><title>Checkout</title><h1>Checkout (harness stub)</h1><p><a href="/cart">Back to cart</a></p>', MIME['.html']);
      if (req.method === 'POST') {
        // contact / customer / localization forms: accept and bounce back (never leaves this machine). Like Shopify, a
        // contact or customer (newsletter) form comes back with ?contact_posted=true / ?customer_posted=true.
        const posted = await readBody(req);
        let location = req.headers.referer || '/';
        const flag = posted && posted.form_type === 'contact' ? 'contact_posted' : posted && posted.form_type === 'customer' ? 'customer_posted' : null;
        if (flag) {
          const back = new URL(location, 'http://harness.local');
          back.searchParams.set(flag, 'true');
          location = back.pathname + back.search;
        }
        return send(res, 302, '', 'text/plain', { Location: location });
      }
      return await renderPage(req, res, url);
    } catch (e) {
      console.error(`[serve] ${req.method} ${req.url}: ${e.message}`);
      if (!res.headersSent) {
        const accept = String(req.headers.accept || '');
        if (/json/.test(accept) || /\.js(on)?$/.test(url ? url.pathname : '')) sendJson(res, e.status || 500, { status: e.status || 500, message: 'Harness error', description: e.message });
        else send(res, e.status || 500, `<!doctype html><meta charset="utf-8"><title>Harness render error</title><body style="font:14px/1.5 monospace;padding:2rem;background:#fff0f0"><h1 style="color:#b00">Harness render error</h1><pre style="white-space:pre-wrap">${escapeHtml(e.message)}</pre></body>`, MIME['.html']);
      }
    } finally {
      const w = takeWarnings();
      if (state.log) {
        console.log(`[serve] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - t0}ms`);
        for (const x of w) console.log(`  warning: ${x}`);
      }
    }
  });
  server.harnessState = state;
  server.ready = ready;
  return server;
}

function listen(server, port, host) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server.address()));
  });
}

// For shoot.js and tests: start a server in-process. Returns { url, server, close }.
async function start(opts = {}) {
  const server = createServer({ log: false, ...opts });
  await server.ready();
  const addr = await listen(server, opts.port != null ? opts.port : 0, opts.host || '127.0.0.1');
  return { url: `http://${addr.address}:${addr.port}`, server, close: () => new Promise((r) => server.close(() => r())) };
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2), ['missing-gifts', 'help', 'quiet']);
  if (args.help) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 17).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    process.exit(0);
  }
  const port = parseInt(args.port, 10) || 8787;
  const host = typeof args.host === 'string' ? args.host : '127.0.0.1';
  const server = createServer({ themeDir: args.theme, outDir: args['out-dir'], cart: args.cart, discounts: typeof args.discounts === 'string' ? args.discounts : undefined, missingGifts: !!args['missing-gifts'], log: !args.quiet });
  server
    .ready()
    .then(() => listen(server, port, host))
    .then((addr) => {
      console.log(`harness server: http://${addr.address}:${addr.port}/__harness/  (theme ${server.harnessState.harness.themeDir})`);
      const w = takeWarnings();
      if (w.length) console.log(`warnings:\n  - ${w.join('\n  - ')}`);
    })
    .catch((e) => {
      console.error(`ERROR: ${e.message}`);
      process.exit(1);
    });
}

module.exports = { createServer, start, pairsToObject, parseMultipart, themeOfHtml };
