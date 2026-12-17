import { test } from 'node:test';
import assert from 'node:assert/strict';
import { train, predict, tokenize } from '../src/bayes.js';
import { analyze } from '../src/analyze.js';
import { createReport, validateReport, aggregate } from '../src/report.js';

test('tokenizer replaces links, money and numbers', () => {
  const t = tokenize('Pay ₦5,000 at bit.ly/x by 2027');
  assert.ok(t.includes('zzmoney'));
  assert.ok(t.includes('zzlink'));
  assert.ok(t.includes('zznum'));
});

test('naive Bayes learns a simple split', () => {
  const m = train([
    { text: 'pay fee now win money', label: 'scam' },
    { text: 'send fee claim prize', label: 'scam' },
    { text: 'free class at school library', label: 'legit' },
    { text: 'apply at official website free', label: 'legit' }
  ]);
  assert.ok(predict(m, 'pay the fee to claim') > 0.5);
  assert.ok(predict(m, 'free library class') < 0.5);
  assert.throws(() => train([{ text: 'x', label: 'maybe' }]));
});

test('reports are anonymous and valid, and stats hold no text', () => {
  const r = analyze('Pay N5,000 to 08031234567 or ade@gmail.com. Visit https://fake-nelf.com/apply');
  const rep = createReport(r, { channel: 'whatsapp', kind: 'loan', state: 'Kaduna' }, new Date('2027-01-05T10:00:00Z'));
  assert.deepEqual(validateReport(rep), []);
  assert.doesNotMatch(rep.text, /0803|ade@/);
  assert.deepEqual(rep.domains, ['fake-nelf.com']);
  assert.equal(rep.date, '2027-01-05');
  const stats = aggregate([rep, { ...rep, id: 'abcdefabcdef', channel: 'sms' }]);
  assert.equal(stats.reports, 2);
  assert.equal(stats.byChannel.whatsapp, 1);
  assert.ok(!JSON.stringify(stats).includes('Pay'));
});

test('unknown report fields fall back to safe values', () => {
  const rep = createReport(analyze('hello'), { channel: 'pigeon', state: 'Atlantis' });
  assert.equal(rep.channel, 'other');
  assert.equal(rep.state, null);
});
