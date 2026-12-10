'use strict';
// Colour objects (color settings) and Shopify colour filters.
const { Drop } = require('liquidjs');

const NAMED = {
  black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00',
  gray: '#808080', grey: '#808080', orange: '#ffa500', purple: '#800080', pink: '#ffc0cb', transparent: 'rgba(0,0,0,0)',
};

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function parseColor(input) {
  if (input == null || input === '') return null;
  if (input instanceof ColorDrop) return { r: input.red, g: input.green, b: input.blue, a: input.alpha };
  let s = String(input).trim().toLowerCase();
  if (NAMED[s]) s = NAMED[s];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? Math.round((parseInt(h.slice(6, 8), 16) / 255) * 100) / 100 : 1 };
  }
  m = s.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].replace('/', ' ').split(/[\s,]+/).filter(Boolean);
    const num = (p, max) => (p.endsWith('%') ? (parseFloat(p) / 100) * max : parseFloat(p));
    return { r: Math.round(num(parts[0], 255)), g: Math.round(num(parts[1], 255)), b: Math.round(num(parts[2], 255)), a: parts[3] != null ? num(parts[3], 1) : 1 };
  }
  m = s.match(/^hsla?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].replace('/', ' ').split(/[\s,]+/).filter(Boolean);
    const [r, g, b] = hslToRgb(parseFloat(parts[0]), parseFloat(parts[1]), parseFloat(parts[2]));
    const a = parts[3] != null ? (parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])) : 1;
    return { r, g, b, a };
  }
  return null;
}

const hex2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
const fmtAlpha = (a) => {
  const v = Math.round(a * 1000) / 1000;
  return String(v);
};

function toHex(c) {
  return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
}
function toRgbString(c) {
  return c.a < 1 ? `rgba(${c.r}, ${c.g}, ${c.b}, ${fmtAlpha(c.a)})` : `rgb(${c.r}, ${c.g}, ${c.b})`;
}
function toDefault(c) {
  return c.a < 1 ? `rgba(${c.r}, ${c.g}, ${c.b}, ${fmtAlpha(c.a)})` : toHex(c);
}

class ColorDrop extends Drop {
  constructor(c, raw) {
    super();
    this.red = c.r;
    this.green = c.g;
    this.blue = c.b;
    this.alpha = c.a;
    const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
    this.hue = h;
    this.saturation = s;
    this.lightness = l;
    this.rgb = `${c.r} ${c.g} ${c.b}`;
    this.rgba = `${c.r} ${c.g} ${c.b} / ${c.a === 1 ? '1.0' : fmtAlpha(c.a)}`;
    this.__raw = raw;
  }
  valueOf() {
    return toDefault({ r: this.red, g: this.green, b: this.blue, a: this.alpha });
  }
  toString() {
    return this.valueOf();
  }
  toJSON() {
    return this.valueOf();
  }
}

function colorObject(value) {
  const c = parseColor(value);
  return c ? new ColorDrop(c, value) : null;
}

function need(input, filter) {
  const c = parseColor(input);
  if (!c) throw new Error(`${filter}: invalid colour "${input}"`);
  return c;
}

const brightness = (c) => (c.r * 299 + c.g * 587 + c.b * 114) / 1000;
function luminance(c) {
  const ch = [c.r, c.g, c.b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function withHsl(c, fn) {
  let [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  [h, s, l] = fn(h, s, l);
  const [r, g, b] = hslToRgb(h, clamp(s, 0, 100), clamp(l, 0, 100));
  return { r, g, b, a: c.a };
}

const filters = {
  color_to_rgb: (v) => (v == null || v === '' ? '' : toRgbString(need(v, 'color_to_rgb'))),
  color_to_hex: (v) => (v == null || v === '' ? '' : toHex(need(v, 'color_to_hex'))),
  color_to_hsl: (v) => {
    if (v == null || v === '') return '';
    const c = need(v, 'color_to_hsl');
    const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
    return c.a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${fmtAlpha(c.a)})` : `hsl(${h}, ${s}%, ${l}%)`;
  },
  color_extract: (v, comp) => {
    const c = need(v, 'color_extract');
    const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
    return { red: c.r, green: c.g, blue: c.b, alpha: c.a, hue: h, saturation: s, lightness: l }[comp];
  },
  color_brightness: (v) => Math.round(brightness(need(v, 'color_brightness')) * 100) / 100,
  color_modify: (v, comp, value) => {
    const c = need(v, 'color_modify');
    const n = Number(value);
    let out = { ...c };
    if (comp === 'red') out.r = clamp(n, 0, 255);
    else if (comp === 'green') out.g = clamp(n, 0, 255);
    else if (comp === 'blue') out.b = clamp(n, 0, 255);
    else if (comp === 'alpha') out.a = clamp(n, 0, 1);
    else if (comp === 'hue') out = withHsl(c, (h, s, l) => [n, s, l]);
    else if (comp === 'saturation') out = withHsl(c, (h, s, l) => [h, n, l]);
    else if (comp === 'lightness') out = withHsl(c, (h, s, l) => [h, s, n]);
    else throw new Error(`color_modify: unknown component "${comp}"`);
    return toDefault(out);
  },
  color_lighten: (v, p) => toDefault(withHsl(need(v, 'color_lighten'), (h, s, l) => [h, s, l + Number(p)])),
  color_darken: (v, p) => toDefault(withHsl(need(v, 'color_darken'), (h, s, l) => [h, s, l - Number(p)])),
  color_saturate: (v, p) => toDefault(withHsl(need(v, 'color_saturate'), (h, s, l) => [h, s + Number(p), l])),
  color_desaturate: (v, p) => toDefault(withHsl(need(v, 'color_desaturate'), (h, s, l) => [h, s - Number(p), l])),
  color_mix: (v, other, weight) => {
    const a = need(v, 'color_mix');
    const b = need(other, 'color_mix');
    const w = (weight == null ? 50 : Number(weight)) / 100;
    const mix = (x, y) => Math.round(x * w + y * (1 - w));
    return toDefault({ r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b), a: Math.round((a.a * w + b.a * (1 - w)) * 100) / 100 });
  },
  color_contrast: (v, other) => {
    const l1 = luminance(need(v, 'color_contrast'));
    const l2 = luminance(need(other, 'color_contrast'));
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 10) / 10;
  },
  color_difference: (v, other) => {
    const a = need(v, 'color_difference');
    const b = need(other, 'color_difference');
    return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
  },
  brightness_difference: (v, other) => Math.round(Math.abs(brightness(need(v, 'brightness_difference')) - brightness(need(other, 'brightness_difference')))),
  hex_to_rgba: (v, alpha) => {
    const c = need(v, 'hex_to_rgba');
    const a = alpha == null ? c.a : Number(alpha);
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${fmtAlpha(a)})`;
  },
};

module.exports = { ColorDrop, colorObject, parseColor, colorFilters: filters };
