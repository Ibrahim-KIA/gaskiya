// Measures the checker on the seed dataset with 5-fold cross-validation:
// the model is always tested on messages it was not trained on.
// "Flagged" means level high or medium.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { train } from '../src/bayes.js';
import { analyze } from '../src/analyze.js';
import { loadSeed, ROOT } from './load.js';

const FOLDS = 5;
const data = loadSeed();
const modes = {
  rules_only: (text) => analyze(text, { model: null }),
  model_only: null,
  combined: null
};

const results = { rules_only: [], model_only: [], combined: [], high_only_combined: [] };
for (let k = 0; k < FOLDS; k++) {
  const testSet = data.filter((_, i) => i % FOLDS === k);
  const trainSet = data.filter((_, i) => i % FOLDS !== k);
  const model = train(trainSet);
  for (const ex of testSet) {
    const truth = ex.label === 'scam';
    const r = modes.rules_only(ex.text);
    const c = analyze(ex.text, { model });
    const m = c.modelProbability >= 0.5;
    results.rules_only.push({ truth, flagged: r.level !== 'low', id: ex.id });
    results.model_only.push({ truth, flagged: m, id: ex.id });
    results.combined.push({ truth, flagged: c.level !== 'low', id: ex.id });
    results.high_only_combined.push({ truth, flagged: c.level === 'high', id: ex.id });
  }
}

function metrics(rows) {
  const tp = rows.filter((r) => r.truth && r.flagged).length;
  const fp = rows.filter((r) => !r.truth && r.flagged).length;
  const fn = rows.filter((r) => r.truth && !r.flagged).length;
  const tn = rows.filter((r) => !r.truth && !r.flagged).length;
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  return { tp, fp, fn, tn, precision: +precision.toFixed(3), recall: +recall.toFixed(3), f1: +f1.toFixed(3),
    missed: rows.filter((r) => r.truth && !r.flagged).map((r) => r.id),
    falseAlarms: rows.filter((r) => !r.truth && r.flagged).map((r) => r.id) };
}

const report = { dataset: 'data/seed-messages.jsonl', messages: data.length, scams: data.filter((d) => d.label === 'scam').length, folds: FOLDS, note: 'Synthetic seed data written by the team. Real-world accuracy must be measured in the pilot.', results: {} };
for (const [name, rows] of Object.entries(results)) report.results[name] = metrics(rows);
writeFileSync(join(ROOT, 'docs/evaluation.json'), JSON.stringify(report, null, 2) + '\n');
for (const [name, m] of Object.entries(report.results)) {
  console.log(`${name.padEnd(20)} precision ${m.precision}  recall ${m.recall}  F1 ${m.f1}  (missed ${m.missed.join(',') || '-'}; false alarms ${m.falseAlarms.join(',') || '-'})`);
}
