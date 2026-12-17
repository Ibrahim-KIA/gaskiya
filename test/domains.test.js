import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractHosts, registrableDomain, looksLike, isOfficialFor, editDistance } from '../src/domains.js';
import { PROGRAMMES } from '../src/registry.js';

const byId = (id) => PROGRAMMES.find((p) => p.id === id);

test('finds links with and without http', () => {
  assert.deepEqual(extractHosts('apply at https://www.nelf.gov.ng/apply or bit.ly/x'), ['nelf.gov.ng', 'bit.ly']);
  assert.deepEqual(extractHosts('e.g. Mr.Ade said so'), []);
  assert.deepEqual(extractHosts('mail me at ade@gmail.com'), []);
});

test('registrable domain handles .gov.ng and .com.ng', () => {
  assert.equal(registrableDomain('portal.nelf.gov.ng'), 'nelf.gov.ng');
  assert.equal(registrableDomain('x.y.example.com.ng'), 'example.com.ng');
  assert.equal(registrableDomain('a.b.unicef.org'), 'unicef.org');
});

test('official domains and look-alikes', () => {
  assert.equal(isOfficialFor('nelf.gov.ng', byId('nelfund')), true);
  assert.equal(isOfficialFor('nelf.gov.ng.evil.com', byId('nelfund')), false);
  assert.equal(looksLike('nelfund-portal.com.ng', byId('nelfund')), true);
  assert.equal(looksLike('unlcef.org-fund.com', byId('unicef')), true);
  assert.equal(looksLike('unicef.org', byId('unicef')), false);
  assert.equal(looksLike('example.com', byId('unicef')), false);
});

test('edit distance', () => {
  assert.equal(editDistance('unicef', 'unlcef'), 1);
  assert.equal(editDistance('abc', 'abc'), 0);
});
