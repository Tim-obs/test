#!/usr/bin/env node
'use strict';
// Side-by-side comparison of two screenshots: [A | B | diff] composite PNG + pixelmatch diff %.
// Run `node harness/compare.js --help` for usage.
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');
const { parseArgs } = require('./lib/util');

const USAGE = `Usage: node harness/compare.js <a.png> <b.png> --out <side-by-side.png> [options]

  Both images are scaled to the same width (the smaller one, or --width) before diffing.
  --out <png>          composite [A | B | diff] (default: <a>__vs__<b>.png next to a.png)
  --label-a <text>     label above A (default: file name); --label-b likewise
  --width <px>         common width (default: min(widthA, widthB))
  --crop <y0>:<y1>     compare only rows y0..y1 (after scaling)
  --slice <px>         also write the composite in horizontal slices of <px> rows: <out>-1.png, <out>-2.png ...
  --threshold <0..1>   pixelmatch colour threshold (default 0.1)
  --no-diff            omit the diff panel
  --json               print the summary as JSON
Prints: overall diff % over the overlapping height, height difference, and the worst 100px bands.`;

// ------------------------------------------------------------------ tiny 5x7 bitmap font for labels
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0],
  '-': [0, 0, 0, 31, 0, 0, 0], _: [0, 0, 0, 0, 0, 0, 31], '/': [0, 1, 2, 4, 8, 16, 0], '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8], '%': [24, 25, 2, 4, 8, 19, 3], '#': [10, 10, 31, 10, 31, 10, 10], '+': [0, 4, 4, 31, 4, 4, 0],
  '=': [0, 0, 31, 0, 31, 0, 0], '>': [8, 4, 2, 1, 2, 4, 8], '<': [2, 4, 8, 16, 8, 4, 2], '[': [14, 8, 8, 8, 8, 8, 14],
  ']': [14, 2, 2, 2, 2, 2, 14], '?': [14, 17, 1, 2, 4, 0, 4], '!': [4, 4, 4, 4, 4, 0, 4], '@': [14, 17, 1, 13, 21, 21, 14],
  '&': [12, 18, 20, 8, 21, 18, 13], '*': [0, 4, 21, 14, 21, 4, 0], "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0], '|': [4, 4, 4, 4, 4, 4, 4],
};

function fillRect(img, x0, y0, w, h, [r, g, b]) {
  for (let y = Math.max(0, y0); y < Math.min(img.height, y0 + h); y++) {
    for (let x = Math.max(0, x0); x < Math.min(img.width, x0 + w); x++) {
      const i = (y * img.width + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
}

function drawText(img, x0, y0, text, color, scale = 2, maxWidth = Infinity) {
  let x = x0;
  for (const ch of String(text).toUpperCase()) {
    if (x + 6 * scale > x0 + maxWidth) break;
    const g = FONT[ch] || FONT['?'];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) if (g[row] & (1 << (4 - col))) fillRect(img, x + col * scale, y0 + row * scale, scale, scale, color);
    }
    x += 6 * scale;
  }
}

// ------------------------------------------------------------------ image helpers
function readPng(file) {
  const buf = fs.readFileSync(file);
  if (buf.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error(`${file} is not a PNG (take screenshots with harness/shoot.js)`);
  return PNG.sync.read(buf);
}

// Area-average downscale / bilinear upscale to width w.
function resize(src, w) {
  if (src.width === w) return src;
  const h = Math.max(1, Math.round((src.height * w) / src.width));
  const dst = new PNG({ width: w, height: h });
  const sx = src.width / w;
  const sy = src.height / h;
  if (sx >= 1) {
    for (let y = 0; y < h; y++) {
      const y0 = y * sy;
      const y1 = Math.min(src.height, (y + 1) * sy);
      for (let x = 0; x < w; x++) {
        const x0 = x * sx;
        const x1 = Math.min(src.width, (x + 1) * sx);
        const acc = [0, 0, 0, 0];
        let tot = 0;
        for (let yy = Math.floor(y0); yy < Math.ceil(y1); yy++) {
          const wy = Math.min(yy + 1, y1) - Math.max(yy, y0);
          for (let xx = Math.floor(x0); xx < Math.ceil(x1); xx++) {
            const wgt = wy * (Math.min(xx + 1, x1) - Math.max(xx, x0));
            const i = (yy * src.width + xx) * 4;
            for (let c = 0; c < 4; c++) acc[c] += src.data[i + c] * wgt;
            tot += wgt;
          }
        }
        const o = (y * w + x) * 4;
        for (let c = 0; c < 4; c++) dst.data[o + c] = Math.round(acc[c] / tot);
      }
    }
  } else {
    for (let y = 0; y < h; y++) {
      const fy = Math.min(src.height - 1, (y + 0.5) * sy - 0.5);
      const y0 = Math.max(0, Math.floor(fy));
      const y1 = Math.min(src.height - 1, y0 + 1);
      const dy = Math.max(0, fy - y0);
      for (let x = 0; x < w; x++) {
        const fx = Math.min(src.width - 1, (x + 0.5) * sx - 0.5);
        const x0 = Math.max(0, Math.floor(fx));
        const x1 = Math.min(src.width - 1, x0 + 1);
        const dx = Math.max(0, fx - x0);
        const o = (y * w + x) * 4;
        for (let c = 0; c < 4; c++) {
          const p = (yy, xx) => src.data[(yy * src.width + xx) * 4 + c];
          dst.data[o + c] = Math.round(p(y0, x0) * (1 - dx) * (1 - dy) + p(y0, x1) * dx * (1 - dy) + p(y1, x0) * (1 - dx) * dy + p(y1, x1) * dx * dy);
        }
      }
    }
  }
  return dst;
}

function crop(img, y0, y1) {
  const a = Math.max(0, Math.min(img.height, y0));
  const b = Math.max(a + 1, Math.min(img.height, y1));
  const out = new PNG({ width: img.width, height: b - a });
  img.data.copy(out.data, 0, a * img.width * 4, b * img.width * 4);
  return out;
}

function blit(dst, src, dx, dy) {
  for (let y = 0; y < src.height && dy + y < dst.height; y++) {
    src.data.copy(dst.data, ((dy + y) * dst.width + dx) * 4, y * src.width * 4, (y + 1) * src.width * 4);
  }
}

// ------------------------------------------------------------------ compare
function compare(fileA, fileB, opts = {}) {
  let a = readPng(fileA);
  let b = readPng(fileB);
  const origA = `${a.width}x${a.height}`;
  const origB = `${b.width}x${b.height}`;
  const w = Number(opts.width) || Math.min(a.width, b.width);
  a = resize(a, w);
  b = resize(b, w);
  if (opts.crop) {
    const [y0, y1] = String(opts.crop).split(':').map((n) => parseInt(n, 10));
    a = crop(a, y0 || 0, Number.isFinite(y1) ? y1 : a.height);
    b = crop(b, y0 || 0, Number.isFinite(y1) ? y1 : b.height);
  }
  const hMin = Math.min(a.height, b.height);
  const hMax = Math.max(a.height, b.height);
  const ca = crop(a, 0, hMin);
  const cb = crop(b, 0, hMin);
  const diff = new PNG({ width: w, height: hMin });
  const mismatched = pixelmatch(ca.data, cb.data, diff.data, w, hMin, { threshold: opts.threshold != null ? Number(opts.threshold) : 0.1, alpha: 0.25, includeAA: false, diffColor: [230, 0, 40] });
  // per-band (100px) mismatch, computed from the red diff pixels
  const BAND = 100;
  const bands = [];
  for (let y0 = 0; y0 < hMin; y0 += BAND) {
    let n = 0;
    const y1 = Math.min(hMin, y0 + BAND);
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (diff.data[i] === 230 && diff.data[i + 1] === 0 && diff.data[i + 2] === 40) n++;
      }
    }
    bands.push({ y0, y1, pct: Math.round((n / ((y1 - y0) * w)) * 1000) / 10 });
  }
  const summary = {
    a: fileA, b: fileB, a_size: origA, b_size: origB, compared_width: w, compared_height: hMin,
    height_a: a.height, height_b: b.height, height_diff_px: b.height - a.height,
    diff_pct: Math.round((mismatched / (w * hMin)) * 10000) / 100, mismatched_px: mismatched,
    worst_bands: bands.filter((x) => x.pct > 0).sort((x, y) => y.pct - x.pct).slice(0, 6),
  };

  // composite: [A | B | diff] with a two-line label strip per panel
  const GAP = 16;
  const LABEL = 46;
  const panels = opts.noDiff ? 2 : 3;
  const comp = new PNG({ width: w * panels + GAP * (panels - 1), height: hMax + LABEL });
  fillRect(comp, 0, 0, comp.width, comp.height, [200, 200, 200]);
  // area below the shorter image gets a hatch pattern
  for (let p = 0; p < panels; p++) {
    const x0 = p * (w + GAP);
    for (let y = LABEL; y < comp.height; y++) for (let x = x0; x < x0 + w; x++) if (((x + y) >> 3) % 2 === 0) fillRect(comp, x, y, 1, 1, [175, 175, 175]);
  }
  blit(comp, a, 0, LABEL);
  blit(comp, b, w + GAP, LABEL);
  if (!opts.noDiff) {
    blit(comp, diff, 2 * (w + GAP), LABEL);
    if (hMax > hMin) fillRect(comp, 2 * (w + GAP), LABEL + hMin, w, hMax - hMin, [255, 205, 215]);
  }
  const strips = [
    [opts.labelA || `A: ${path.basename(fileA)}`, `${origA} H ${a.height}`, [24, 70, 150]],
    [opts.labelB || `B: ${path.basename(fileB)}`, `${origB} H ${b.height}`, [190, 90, 10]],
    [`DIFF ${summary.diff_pct}%`, `B-A H ${summary.height_diff_px >= 0 ? '+' : ''}${summary.height_diff_px}PX`, [150, 20, 40]],
  ];
  const drawLabels = (img, line2Extra = '') => {
    for (let p = 0; p < panels; p++) {
      const x0 = p * (w + GAP);
      fillRect(img, x0, 0, w, LABEL, strips[p][2]);
      drawText(img, x0 + 8, 6, strips[p][0], [255, 255, 255], 2, w - 16);
      drawText(img, x0 + 8, 26, p === panels - 1 && line2Extra ? line2Extra : strips[p][1], [255, 255, 255], 2, w - 16);
    }
  };
  drawLabels(comp);
  const out = path.resolve(opts.out || path.join(path.dirname(fileA), `${path.basename(fileA, '.png')}__vs__${path.basename(fileB, '.png')}.png`));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, PNG.sync.write(comp));
  summary.out = out;
  summary.out_size = `${comp.width}x${comp.height}`;
  if (opts.slice) {
    const step = Math.max(200, parseInt(opts.slice, 10));
    summary.slices = [];
    const total = Math.ceil((comp.height - LABEL) / step);
    for (let y = LABEL, n = 1; y < comp.height; y += step, n++) {
      const y1 = Math.min(comp.height, y + step);
      const part = crop(comp, y, y1);
      const withLabel = new PNG({ width: comp.width, height: part.height + LABEL });
      blit(withLabel, part, 0, LABEL);
      drawLabels(withLabel, `ROWS ${y - LABEL}-${y1 - LABEL} (${n}/${total})`);
      const f = out.replace(/\.png$/, `-${n}.png`);
      fs.writeFileSync(f, PNG.sync.write(withLabel));
      summary.slices.push(f);
    }
  }
  return summary;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2), ['no-diff', 'json', 'help']);
  if (args.help || args._.length < 2) {
    console.log(USAGE);
    process.exit(args.help ? 0 : 1);
  }
  try {
    const s = compare(path.resolve(args._[0]), path.resolve(args._[1]), {
      out: args.out, labelA: args['label-a'], labelB: args['label-b'], width: args.width, crop: args.crop, slice: args.slice,
      threshold: args.threshold, noDiff: !!args['no-diff'],
    });
    if (args.json) console.log(JSON.stringify(s, null, 1));
    else {
      console.log(`${s.out} (${s.out_size})`);
      console.log(`diff ${s.diff_pct}% of ${s.compared_width}x${s.compared_height} (A ${s.a_size} -> height ${s.height_a}, B ${s.b_size} -> height ${s.height_b}, B-A height ${s.height_diff_px >= 0 ? '+' : ''}${s.height_diff_px}px)`);
      if (s.worst_bands.length) console.log(`worst 100px bands: ${s.worst_bands.map((x) => `${x.y0}-${x.y1}: ${x.pct}%`).join(', ')}`);
      if (s.slices) console.log(`slices: ${s.slices.join(', ')}`);
      else if (s.out_size.split('x')[1] > 3000) console.log('tip: the composite is tall; use --slice 1200 (or --crop y0:y1) to get readable parts');
    }
  } catch (e) {
    console.error(`ERROR: ${e.message}`);
    process.exit(1);
  }
}

module.exports = { compare, resize };
