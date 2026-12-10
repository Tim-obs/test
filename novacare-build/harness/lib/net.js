'use strict';
// Network helpers. Uses Node's fetch (works through the session proxy) and falls back to curl,
// which reads HTTPS_PROXY and the CA bundle from the environment. TLS verification is never disabled.
const { execFile } = require('child_process');

const UA_CHROME =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function viaFetch(url, headers, timeoutMs) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: ctl.signal, redirect: 'follow' });
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, buffer: buf, contentType: res.headers.get('content-type') || '' };
  } finally {
    clearTimeout(t);
  }
}

function viaCurl(url, headers, timeoutMs) {
  return new Promise((resolve, reject) => {
    const args = ['-sS', '-L', '--max-time', String(Math.ceil(timeoutMs / 1000)), '-w', '\n%{http_code}'];
    for (const [k, v] of Object.entries(headers || {})) args.push('-H', `${k}: ${v}`);
    args.push(url);
    execFile('curl', args, { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err);
      const s = stdout;
      const nl = s.lastIndexOf(0x0a);
      const status = parseInt(s.slice(nl + 1).toString('utf8'), 10) || 0;
      resolve({ status, buffer: s.slice(0, nl), contentType: '' });
    });
  });
}

async function fetchBuffer(url, { headers = {}, timeoutMs = 20000, range } = {}) {
  const h = { 'User-Agent': UA_CHROME, ...headers };
  if (range) h.Range = range;
  let res;
  try {
    res = await viaFetch(url, h, timeoutMs);
  } catch (e) {
    res = await viaCurl(url, h, timeoutMs);
  }
  if (res.status >= 400) {
    const err = new Error(`HTTP ${res.status} for ${url}`);
    err.status = res.status;
    throw err;
  }
  return res;
}

async function fetchText(url, opts) {
  const res = await fetchBuffer(url, opts);
  return res.buffer.toString('utf8');
}

module.exports = { fetchBuffer, fetchText, UA_CHROME };
