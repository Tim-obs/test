'use strict';
// Small shared helpers for the NovaCare preview harness.
const fs = require('fs');
const path = require('path');

const HARNESS_DIR = path.resolve(__dirname, '..');
const BUILD_DIR = path.resolve(HARNESS_DIR, '..');
const DEFAULT_THEME_DIR = path.resolve(BUILD_DIR, '..', 'novacare-theme');
const SCRATCH_DIR = '/tmp/claude-0/s/025389632190/scratchpad';

class HarnessError extends Error {
  constructor(message) {
    super(message);
    this.name = 'HarnessError';
  }
}

// ---------------------------------------------------------------- warnings
// Warnings are collected per process and de-duplicated; CLIs print them at the end.
const warnings = new Map();
function warn(msg) {
  warnings.set(msg, (warnings.get(msg) || 0) + 1);
}
function takeWarnings() {
  const list = [...warnings.entries()].map(([m, n]) => (n > 1 ? `${m} (x${n})` : m));
  warnings.clear();
  return list;
}

// ---------------------------------------------------------------- strings
function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(s) {
  return escapeHtml(s);
}

function handleize(s) {
  // Like Shopify: lowercase, drop quotes/brackets, every run of other non-alphanumeric chars -> '-'.
  // NFD (not NFKD) strips accents but keeps symbols such as ™ out of the handle.
  return String(s == null ? '' : s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripHtml(s) {
  return String(s == null ? '' : s)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]*>/g, '');
}

function decodeEntities(s) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', trade: '™', reg: '®', copy: '©' };
  return String(s == null ? '' : s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return Object.prototype.hasOwnProperty.call(named, e.toLowerCase()) ? named[e.toLowerCase()] : m;
  });
}

// ---------------------------------------------------------------- JSON
// Shopify JSON templates may start with a /* ... */ comment block; strip comments outside strings.
function stripJsonComments(src) {
  let out = '';
  let i = 0;
  let inStr = false;
  while (i < src.length) {
    const c = src[i];
    if (inStr) {
      out += c;
      if (c === '\\') { out += src[i + 1] || ''; i += 2; continue; }
      if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') { inStr = true; out += c; i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i + 2);
      i = end < 0 ? src.length : end;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function parseJsonLoose(src, file) {
  try {
    return JSON.parse(stripJsonComments(String(src).replace(/^﻿/, '')));
  } catch (e) {
    throw new HarnessError(`Invalid JSON in ${file}: ${e.message}`);
  }
}

function readJsonFile(file, fallback) {
  if (!fs.existsSync(file)) {
    if (arguments.length > 1) return fallback;
    throw new HarnessError(`File not found: ${file}`);
  }
  return parseJsonLoose(fs.readFileSync(file, 'utf8'), file);
}

function writeJsonFile(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
}

// ---------------------------------------------------------------- CLI args
// Minimal argv parser: --key value, --flag, positional args.
function parseArgs(argv, booleanFlags = []) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      let key = a.slice(2);
      let val;
      const eq = key.indexOf('=');
      if (eq >= 0) { val = key.slice(eq + 1); key = key.slice(0, eq); }
      if (val === undefined) {
        if (booleanFlags.includes(key) || i + 1 >= argv.length || argv[i + 1].startsWith('--')) val = true;
        else val = argv[++i];
      }
      out[key] = val;
    } else {
      out._.push(a);
    }
  }
  return out;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function relTheme(themeDir, file) {
  const rel = path.relative(themeDir, file);
  return rel.startsWith('..') ? file : rel;
}

// Deterministic 32-bit FNV-1a hash (used for stable fake ids).
function hash32(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

module.exports = {
  HARNESS_DIR,
  BUILD_DIR,
  DEFAULT_THEME_DIR,
  SCRATCH_DIR,
  HarnessError,
  warn,
  takeWarnings,
  escapeHtml,
  escapeAttr,
  handleize,
  stripHtml,
  decodeEntities,
  stripJsonComments,
  parseJsonLoose,
  readJsonFile,
  writeJsonFile,
  parseArgs,
  sleep,
  relTheme,
  hash32,
};
