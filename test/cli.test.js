import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));

test('CLI flags a scam with exit code 1 and JSON output', () => {
  const out = spawnSync(process.execPath, [cli, '--json', 'Pay N2,000 activation fee to get your loan'], { encoding: 'utf8' });
  assert.equal(out.status, 1);
  assert.equal(JSON.parse(out.stdout).level, 'high');
});

test('CLI reads standard input and answers in Pidgin', () => {
  const out = spawnSync(process.execPath, [cli, '--lang', 'pcm'], { input: 'Free chess club on Saturday', encoding: 'utf8' });
  assert.equal(out.status, 0);
  assert.match(out.stdout, /We no see any warning sign/);
});
