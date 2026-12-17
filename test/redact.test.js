import { test } from 'node:test';
import assert from 'node:assert/strict';
import { redact, containsPersonalData } from '../src/redact.js';

test('removes Nigerian phone numbers in common formats', () => {
  for (const p of ['08031234567', '0803 123 4567', '+2348031234567', '234-803-123-4567', '0701-234-5678']) {
    assert.equal(redact(`call ${p} now`), 'call [phone] now', p);
  }
});

test('removes e-mail, BVN or NIN, account and card numbers', () => {
  assert.equal(redact('mail ade.b@gmail.com'), 'mail [email]');
  assert.equal(redact('BVN 22123456789'), 'BVN [id-number]');
  assert.equal(redact('acct 0123456789'), 'acct [account-number]');
  assert.equal(redact('card 4111 1111 1111 1111'), 'card [card-number]');
});

test('leaves ordinary text and amounts alone', () => {
  const s = 'Pay N5,000 by 2027 for 300 slots';
  assert.equal(redact(s), s);
  assert.equal(containsPersonalData(s), false);
});
