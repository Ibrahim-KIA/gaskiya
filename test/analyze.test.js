import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, formatPlain } from '../src/analyze.js';

const ids = (r) => r.signals.map((s) => s.id);

test('upfront fee on a look-alike loan site is high risk', () => {
  const r = analyze('Apply for the student loan at nelfund-portal.com.ng. Pay N3,500 processing fee within 24 hours.');
  assert.equal(r.level, 'high');
  assert.ok(ids(r).includes('upfront_fee'));
  assert.ok(ids(r).includes('lookalike_website'));
  assert.ok(ids(r).includes('government_programme_not_on_gov_ng'));
});

test('asking for an OTP is high risk even without other signs', () => {
  assert.equal(analyze('Kindly send the OTP you just received to confirm your scholarship.').level, 'high');
});

test('safety tips that mention fees or OTPs are not flagged', () => {
  const r = analyze('NELFUND applications are free on nelf.gov.ng. There is no application fee. Never share your OTP or password.');
  assert.equal(r.level, 'low');
  assert.ok(r.reassurance, 'official link should count in favour');
});

test('BVN request by WhatsApp is at least medium without the model', () => {
  const r = analyze('Selected candidates should send NIN and bank details to the coordinator via WhatsApp.', { model: null });
  assert.notEqual(r.level, 'low');
});

test('government claim without a .gov.ng link is flagged', () => {
  const r = analyze('Federal Government youth grant. Register at fg-grant.site', { model: null });
  assert.ok(ids(r).includes('government_programme_not_on_gov_ng'));
});

test('ordinary notices stay low', () => {
  assert.equal(analyze('Free maths lessons for SS2 students hold on Saturday in room 4.').level, 'low');
});

test('Pidgin output and plain-text format', () => {
  const r = analyze('Pay N2,000 registration fee now', { lang: 'pcm' });
  const text = formatPlain(r);
  assert.match(text, /Danger/);
  assert.match(text, /Wetin you go do/);
  assert.ok(text.length < 900);
});

test('the result never contains the phone number from the message', () => {
  const r = analyze('Send N5,000 to 08031234567 to claim your grant');
  assert.doesNotMatch(r.redactedText, /0803/);
});
