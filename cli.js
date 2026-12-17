#!/usr/bin/env node
// Command line: check a message for warning signs.
//   node cli.js "message text"          check text given as an argument
//   node cli.js --file message.txt      check text from a file
//   echo "message" | node cli.js        check text from standard input
// Options: --lang pcm (Nigerian Pidgin), --json (machine-readable output)
import { readFileSync } from 'node:fs';
import { analyze, formatPlain } from './src/analyze.js';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i === -1) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i === -1) return false; args.splice(i, 1); return true; };

if (flag('--help') || flag('-h')) {
  console.log('Usage: gaskiya [--lang en|pcm] [--json] [--file path] ["message text"]');
  process.exit(0);
}
const lang = opt('--lang') || 'en';
const file = opt('--file');
const json = flag('--json');

let text = file ? readFileSync(file, 'utf8') : args.join(' ');
if (!text && !process.stdin.isTTY) text = readFileSync(0, 'utf8');
if (!text.trim()) {
  console.error('Give a message to check. Run with --help for usage.');
  process.exit(2);
}

const result = analyze(text, { lang });
if (json) console.log(JSON.stringify(result, null, 2));
else console.log(formatPlain(result));
process.exitCode = result.level === 'high' ? 1 : 0;
