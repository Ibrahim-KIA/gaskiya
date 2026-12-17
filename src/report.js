// Anonymous scam reports and the public statistics built from them.
// A report keeps no name, phone number, e-mail, ID or account number:
// the text is redacted, links are cut down to their domain, and the
// date is kept to the day.

import { redact } from './redact.js';
import { registrableDomain } from './domains.js';

export const CHANNELS = ['whatsapp', 'sms', 'email', 'facebook', 'instagram', 'x', 'tiktok', 'telegram', 'website', 'in_person', 'other'];
export const KINDS = ['scholarship', 'job', 'internship', 'loan', 'grant', 'training', 'visa', 'other'];
export const NG_STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'];

export function createReport(result, details = {}, now = new Date()) {
  const channel = CHANNELS.includes(details.channel) ? details.channel : 'other';
  const kind = KINDS.includes(details.kind) ? details.kind : 'other';
  const state = NG_STATES.includes(details.state) ? details.state : null;
  return {
    schema: 'gaskiya-report/1',
    id: randomId(),
    date: now.toISOString().slice(0, 10),
    channel,
    kind,
    state,
    level: result.level,
    score: result.score,
    signals: result.signals.map((s) => s.id),
    domains: [...new Set(result.links.map(registrableDomain))],
    lostMoney: details.lostMoney === true,
    text: redact(result.redactedText).slice(0, 2000)
  };
}

export function validateReport(r) {
  const errors = [];
  if (r.schema !== 'gaskiya-report/1') errors.push('schema');
  if (!/^[a-z0-9]{12}$/.test(r.id)) errors.push('id');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) errors.push('date');
  if (!CHANNELS.includes(r.channel)) errors.push('channel');
  if (!KINDS.includes(r.kind)) errors.push('kind');
  if (r.state !== null && !NG_STATES.includes(r.state)) errors.push('state');
  if (!['high', 'medium', 'low'].includes(r.level)) errors.push('level');
  if (!Array.isArray(r.signals) || !Array.isArray(r.domains)) errors.push('lists');
  if (typeof r.text !== 'string' || redact(r.text) !== r.text) errors.push('text has personal data');
  return errors;
}

// Public, aggregated numbers: safe to publish because they hold no text.
export function aggregate(reports) {
  const count = (key) => reports.reduce((acc, r) => { const k = r[key] ?? 'unknown'; acc[k] = (acc[k] || 0) + 1; return acc; }, {});
  const signals = {};
  const domains = {};
  const months = {};
  for (const r of reports) {
    for (const s of r.signals) signals[s] = (signals[s] || 0) + 1;
    for (const d of r.domains) domains[d] = (domains[d] || 0) + 1;
    const m = r.date.slice(0, 7);
    months[m] = (months[m] || 0) + 1;
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([key, n2]) => ({ key, count: n2 }));
  return {
    schema: 'gaskiya-stats/1',
    reports: reports.length,
    highRisk: reports.filter((r) => r.level === 'high').length,
    lostMoney: reports.filter((r) => r.lostMoney).length,
    byChannel: count('channel'),
    byKind: count('kind'),
    byState: count('state'),
    byMonth: months,
    topSignals: top(signals, 10),
    topDomains: top(domains, 20)
  };
}

function randomId() {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}
