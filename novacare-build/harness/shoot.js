#!/usr/bin/env node
'use strict';
// Playwright screenshot of a harness page or of the live site.
// Run `node harness/shoot.js --help` for usage.
const fs = require('fs');
const path = require('path');
const { HARNESS_DIR, parseArgs, sleep } = require('./lib/util');

const USAGE = `Usage: node harness/shoot.js --url <url|file|/path> --out <png> [options]

  --url <x>          http(s)://...  (live site or a running serve.js), or a local HTML file (harness/out/x.html),
                     or a storefront path (/products/<handle>, /cart, ...) rendered live by an in-process serve.js
  --out <png>        output file (default: harness/shots/<name>-<desktop|mobile>.png)
  --mobile           iPhone 13 emulation (390x664, touch, mobile UA) at device scale factor 1
  --full             full-page screenshot (default: viewport only)
  --selector <css>   screenshot only the first element matching <css> (scrolled into view)
  --width <px> --height <px>   override the viewport (default desktop 1440x900)
  --wait <ms>        extra wait before the screenshot (default 500)
  --click <css>      click this element first (e.g. open the cart drawer); repeatable as a comma list
  --hide <css>       hide matching elements (popups, chat widgets, cookie bars) before the screenshot
  --freeze           disable CSS animations/transitions and pause videos (stable diffs)
  --no-scroll        do not scroll through the page to trigger lazy content
  --theme <dir> --cart <state> --missing-gifts   options for the in-process server (local files / paths)
  --timeout <ms>     navigation timeout (default 60000)

Live site etiquette: one page per run, HTTP 429 => wait 30 s and retry (max 3). Never submits forms.
Prints the PNG path, its size, and page console errors / failed requests.`;

const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

function defaultOut(url, mobile) {
  let name = String(url).replace(/^https?:\/\/[^/]+/, '').replace(/\.html$/, '').replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '') || 'index';
  if (/^https?:\/\/(www\.)?novacareus\.com/.test(url)) name = `live_${name}`;
  return path.join(HARNESS_DIR, 'shots', `${name}-${mobile ? 'mobile' : 'desktop'}.png`);
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    let y = 0;
    for (let i = 0; i < 200; i++) {
      const max = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
      if (y >= max) break;
      window.scrollTo(0, y);
      await delay(120);
      y += step;
    }
    window.scrollTo(0, 0);
    await delay(200);
  });
}

async function waitForAssets(page, timeoutMs = 15000) {
  await page
    .evaluate(async (timeout) => {
      const deadline = Date.now() + timeout;
      const delay = (ms) => new Promise((r) => setTimeout(r, ms));
      if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, delay(timeout)]);
      while (Date.now() < deadline) {
        const pending = [...document.images].filter((img) => {
          if (img.complete) return false;
          const r = img.getBoundingClientRect();
          const cs = getComputedStyle(img);
          return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
        });
        if (!pending.length) break;
        await delay(150);
      }
    }, timeoutMs)
    .catch(() => {});
}

async function shoot(opts) {
  const { chromium, devices } = require('playwright');
  let server = null;
  let url = String(opts.url || '');
  if (!url) throw new Error('--url is required');
  try {
    if (!/^https?:\/\//.test(url)) {
      // Local HTML file or storefront path: serve it with an in-process harness server.
      const { start } = require('./serve');
      const isFile = /\.html?$/.test(url) && fs.existsSync(path.resolve(url));
      const outDir = isFile ? path.dirname(path.resolve(url)) : undefined;
      server = await start({ themeDir: opts.theme, outDir, cart: opts.cart, missingGifts: opts.missingGifts });
      url = isFile ? `${server.url}/${encodeURIComponent(path.basename(url))}` : `${server.url}${url.startsWith('/') ? '' : '/'}${url}`;
    }
    const launch = { args: ['--disable-dev-shm-usage'] };
    if (process.env.HTTPS_PROXY) launch.proxy = { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost,::1' };
    const browser = await chromium.launch(launch);
    try {
      const ctxOpts = opts.mobile ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { ...DESKTOP };
      if (opts.width || opts.height) ctxOpts.viewport = { width: Number(opts.width) || ctxOpts.viewport.width, height: Number(opts.height) || ctxOpts.viewport.height };
      const context = await browser.newContext({ ...ctxOpts, locale: 'en-US', timezoneId: 'America/New_York' });
      const page = await context.newPage();
      const errors = [];
      const failed = new Map();
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
      page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message || e).slice(0, 300)}`));
      page.on('requestfailed', (r) => {
        let host = '';
        try {
          host = new URL(r.url()).host;
        } catch (e) {
          host = r.url().slice(0, 60);
        }
        failed.set(host, (failed.get(host) || 0) + 1);
      });
      const timeout = Number(opts.timeout) || 60000;
      let resp = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        resp = await page.goto(url, { waitUntil: 'load', timeout }).catch((e) => {
          if (/Timeout/.test(e.message)) return null; // keep going with what loaded
          throw e;
        });
        if (resp && resp.status() === 429 && attempt < 3) {
          console.error(`HTTP 429 from ${url}: waiting 30 s (attempt ${attempt}/3)`);
          await sleep(30000);
          continue;
        }
        break;
      }
      const status = resp ? resp.status() : 0;
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      if (opts.freeze) {
        await page.addStyleTag({ content: '*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition-duration: 0s !important; transition-delay: 0s !important; caret-color: transparent !important; scroll-behavior: auto !important; }' });
        await page.evaluate(() => document.querySelectorAll('video').forEach((v) => { try { v.pause(); v.currentTime = 0; } catch (e) { /* ignore */ } }));
      }
      if (!opts.noScroll) await scrollThrough(page);
      await waitForAssets(page);
      for (const sel of String(opts.click || '').split(',').map((s) => s.trim()).filter(Boolean)) {
        await page.locator(sel).first().click({ timeout: 5000 }).catch((e) => errors.push(`click ${sel}: ${e.message.split('\n')[0]}`));
        await sleep(400);
      }
      if (opts.hide) await page.addStyleTag({ content: `${opts.hide} { display: none !important; }` });
      await sleep(Number(opts.wait != null ? opts.wait : 500));
      // Horizontal overflow is a common mobile bug: report the elements that stick out of the viewport.
      const overflow = await page
        .evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const sw = document.documentElement.scrollWidth;
          if (sw <= vw + 1) return null;
          const desc = (el) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
          const offenders = [...document.body.querySelectorAll('*')]
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ el, r }) => r.right > vw + 1 && r.width > 0 && getComputedStyle(el).position !== 'fixed')
            .filter(({ el }, i, arr) => !arr.some((o) => o.el !== el && o.el.contains(el) && o.r.right >= el.getBoundingClientRect().right));
          return { viewport: vw, scrollWidth: sw, offenders: offenders.slice(0, 5).map(({ el, r }) => `${desc(el)} (right ${Math.round(r.right)}px)`) };
        })
        .catch(() => null);
      const out = path.resolve(opts.out || defaultOut(opts.url, opts.mobile));
      fs.mkdirSync(path.dirname(out), { recursive: true });
      if (opts.selector) {
        const el = page.locator(opts.selector).first();
        if (!(await el.count())) throw new Error(`--selector "${opts.selector}" matched nothing on ${url}`);
        await el.scrollIntoViewIfNeeded().catch(() => {});
        await waitForAssets(page, 5000);
        await el.screenshot({ path: out, animations: opts.freeze ? 'disabled' : 'allow' });
      } else {
        await page.screenshot({ path: out, fullPage: !!opts.full, animations: opts.freeze ? 'disabled' : 'allow' });
      }
      const { PNG } = require('pngjs');
      const png = PNG.sync.read(fs.readFileSync(out));
      return { out, width: png.width, height: png.height, status, url, errors, failed: [...failed.entries()], overflow };
    } finally {
      await browser.close();
    }
  } finally {
    if (server) await server.close();
  }
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2), ['mobile', 'full', 'freeze', 'no-scroll', 'missing-gifts', 'help']);
  if (args.help || !args.url) {
    console.log(USAGE);
    process.exit(args.help ? 0 : 1);
  }
  shoot({
    url: args.url, out: args.out, mobile: !!args.mobile, full: !!args.full, selector: typeof args.selector === 'string' ? args.selector : null,
    width: args.width, height: args.height, wait: args.wait, click: args.click, hide: args.hide, freeze: !!args.freeze,
    noScroll: !!args['no-scroll'], theme: args.theme, cart: args.cart, missingGifts: !!args['missing-gifts'], timeout: args.timeout,
  })
    .then((r) => {
      console.log(`${r.out} (${r.width}x${r.height}) <- ${r.url} [HTTP ${r.status}]`);
      if (r.errors.length) console.log(`console errors (${r.errors.length}):\n  - ${[...new Set(r.errors)].slice(0, 15).join('\n  - ')}`);
      if (r.failed.length) console.log(`failed requests by host: ${r.failed.map(([h, n]) => `${h} x${n}`).join(', ')}`);
      if (r.overflow) console.log(`horizontal overflow: page is ${r.overflow.scrollWidth}px wide in a ${r.overflow.viewport}px viewport; outermost offenders: ${r.overflow.offenders.join(', ')}`);
      process.exit(r.status >= 400 && r.status !== 404 ? 2 : 0);
    })
    .catch((e) => {
      console.error(`ERROR: ${e.message}`);
      process.exit(1);
    });
}

module.exports = { shoot };
