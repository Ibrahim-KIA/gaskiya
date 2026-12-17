// Scores the trained checker on data/holdout-messages.jsonl, a set written
// after the rules were tuned and never used for training or tuning.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyze } from '../src/analyze.js';
import { ROOT } from './load.js';

const data = readFileSync(join(ROOT, 'data/holdout-messages.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const rows = data.map((ex) => { const r = analyze(ex.text); return { id: ex.id, truth: ex.label === 'scam', level: r.level, flagged: r.level !== 'low' }; });
const tp = rows.filter((r) => r.truth && r.flagged).length;
const fp = rows.filter((r) => !r.truth && r.flagged).length;
const fn = rows.filter((r) => r.truth && !r.flagged).length;
const out = { dataset: 'data/holdout-messages.jsonl', messages: rows.length, precision: +(tp / (tp + fp || 1)).toFixed(3), recall: +(tp / (tp + fn || 1)).toFixed(3),
  missed: rows.filter((r) => r.truth && !r.flagged).map((r) => r.id), falseAlarms: rows.filter((r) => !r.truth && r.flagged).map((r) => `${r.id}:${r.level}`) };
writeFileSync(join(ROOT, 'docs/holdout.json'), JSON.stringify(out, null, 2) + '\n');
console.log(out);
