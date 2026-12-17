// Checks one message (a WhatsApp broadcast, SMS, e-mail or web post that
// advertises a scholarship, job, loan, grant or training) and explains the result.

import { RULES, REASSURANCE } from './rules.js';
import { extractHosts, extractEmails } from './domains.js';
import { PROGRAMMES, GOVERNMENT_CLAIMS, findProgrammes } from './registry.js';
import { predict } from './bayes.js';
import { redact } from './redact.js';
import { t } from './messages.js';
import MODEL from './model.js';

// Signs that on their own make a message high risk, whatever else it says.
export const CRITICAL = new Set([
  'asks_for_secret_codes',
  'upfront_fee',
  'payment_by_crypto_or_cards',
  'lookalike_website',
  'government_programme_not_on_gov_ng'
]);

export const THRESHOLDS = { high: 50, medium: 25 };
const MODEL_SHARE = 0.25; // how much the learned model counts next to the explainable rules

export function buildContext(text) {
  const lower = String(text).toLowerCase();
  return {
    text: String(text),
    lower,
    hosts: extractHosts(lower),
    emails: extractEmails(lower),
    programmes: findProgrammes(lower),
    allProgrammes: PROGRAMMES,
    govClaim: GOVERNMENT_CLAIMS.some((g) => lower.includes(g))
  };
}

export function analyze(text, options = {}) {
  const lang = options.lang || 'en';
  const model = options.model === undefined ? MODEL : options.model;
  const words = t(lang);
  const ctx = buildContext(text);

  const signals = [];
  for (const rule of RULES) {
    const evidence = rule.test(ctx);
    if (evidence) signals.push({ id: rule.id, weight: rule.weight, evidence, explanation: rule[lang] || rule.en });
  }
  const reassuranceEvidence = REASSURANCE.test(ctx);
  const reassurance = reassuranceEvidence
    ? { id: REASSURANCE.id, weight: REASSURANCE.weight, evidence: reassuranceEvidence, explanation: REASSURANCE[lang] || REASSURANCE.en }
    : null;

  const rawRules = signals.reduce((s, x) => s + x.weight, 0) + (reassurance ? reassurance.weight : 0);
  const rulesScore = clamp(rawRules, 0, 100);
  const modelProbability = model && options.useModel !== false ? predict(model, ctx.text) : null;
  const score = modelProbability === null
    ? rulesScore
    : clamp(Math.round((1 - MODEL_SHARE) * rulesScore + MODEL_SHARE * modelProbability * 100), 0, 100);

  const hasCritical = signals.some((s) => CRITICAL.has(s.id));
  let level = score >= THRESHOLDS.high || hasCritical ? 'high' : score >= THRESHOLDS.medium ? 'medium' : 'low';
  // The learned model alone may raise a warning, but only to "medium", never to "high".
  if (level === 'low' && modelProbability !== null && modelProbability >= 0.9 && signals.length > 0) level = 'medium';

  signals.sort((a, b) => b.weight - a.weight);
  return {
    level,
    headline: words.level[level],
    score,
    rulesScore,
    modelProbability: modelProbability === null ? null : round(modelProbability, 3),
    signals,
    reassurance,
    programmes: ctx.programmes.map((p) => ({ id: p.id, name: p.name, officialDomains: p.domains })),
    links: ctx.hosts,
    advice: words.advice,
    note: level === 'low' ? words.lowNote : null,
    disclaimer: words.disclaimer,
    redactedText: redact(ctx.text),
    lang
  };
}

// Short plain-text answer that fits in an SMS thread or a WhatsApp reply.
export function formatPlain(result, maxReasons = 3) {
  const words = t(result.lang);
  const lines = [result.headline];
  if (result.signals.length) {
    lines.push('', `${words.reasonsTitle}:`);
    for (const s of result.signals.slice(0, maxReasons)) lines.push(`- ${s.explanation}`);
  }
  if (result.note) lines.push('', result.note);
  for (const p of result.programmes) {
    lines.push('', `${words.official} (${p.name}): ${p.officialDomains.filter((d) => d !== 'gov.ng').join(', ') || '.gov.ng'}`);
  }
  lines.push('', `${words.adviceTitle}:`);
  for (const a of result.advice.slice(0, 2)) lines.push(`- ${a}`);
  return lines.join('\n');
}

function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
function round(x, d) { const f = 10 ** d; return Math.round(x * f) / f; }
