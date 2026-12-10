#!/usr/bin/env node
'use strict';
// Local Shopify theme-check runner (the npm package ships no CLI).
// Usage: node run.js [themeRoot] [--json] [--all]   (default root: /home/user/test/novacare-theme)
//   --all   also print suggestions/info (default prints errors + warnings)
// Exit code 1 when any error-severity offense exists.
const path = require('path');
const { themeCheckRun, Severity } = require('@shopify/theme-check-node');

const args = process.argv.slice(2);
const root = path.resolve(args.find((a) => !a.startsWith('--')) || '/home/user/test/novacare-theme');
const asJson = args.includes('--json');
const showAll = args.includes('--all');
const SEV = { 0: 'error', 1: 'warning', 2: 'info' };

(async () => {
  const configPath = require('fs').existsSync(path.join(root, '.theme-check.yml')) ? path.join(root, '.theme-check.yml') : undefined;
  const result = await themeCheckRun(root, configPath, () => {});
  const offenses = (result.offenses || result).slice().sort((a, b) => a.severity - b.severity || a.uri.localeCompare(b.uri));
  const counts = { error: 0, warning: 0, info: 0 };
  for (const o of offenses) counts[SEV[o.severity]]++;
  if (asJson) {
    console.log(JSON.stringify(offenses.map((o) => ({ severity: SEV[o.severity], check: o.check, file: o.uri.replace('file://' + root + '/', ''), line: o.start && o.start.line + 1, message: o.message })), null, 2));
  } else {
    for (const o of offenses) {
      if (!showAll && o.severity === Severity.INFO) continue;
      const file = o.uri.replace('file://' + root + '/', '');
      console.log(`${SEV[o.severity].toUpperCase().padEnd(7)} ${o.check.padEnd(28)} ${file}:${o.start ? o.start.line + 1 : '?'}  ${o.message}`);
    }
    console.log(`\n${counts.error} error(s), ${counts.warning} warning(s), ${counts.info} info`);
  }
  process.exit(counts.error ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
