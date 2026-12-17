// Builds public statistics from anonymous reports in data/reports/*.json.
// Usage: node scripts/stats.js [reports-folder] [output-file]
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { aggregate, validateReport } from '../src/report.js';
import { ROOT } from './load.js';

const dir = process.argv[2] || join(ROOT, 'data/reports');
const outFile = process.argv[3] || join(ROOT, 'data/stats.json');
const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
const reports = [];
for (const f of files) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const errors = validateReport(r);
  if (errors.length) { console.error(`Skipped ${f}: ${errors.join(', ')}`); continue; }
  reports.push(r);
}
const stats = { ...aggregate(reports), generated: new Date().toISOString().slice(0, 10) };
writeFileSync(outFile, JSON.stringify(stats, null, 2) + '\n');
console.log(`${reports.length} reports -> ${outFile}`);
