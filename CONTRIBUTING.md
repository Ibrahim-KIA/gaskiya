# Contributing to Gaskiya

Thank you for helping young people stay safe.

## Ways to help

- **Correct or add an official website** in `src/registry.js`. Every entry needs a public source (the organisation's own page or an official notice). Run `npm run export-data` after editing.
- **Add a warning-sign rule** in `src/rules.js`, with an explanation in English and Nigerian Pidgin, and a test in `test/analyze.test.js`. Include at least one example that must *not* be flagged.
- **Add labelled examples** to `data/seed-messages.jsonl`. Never add a real person's name, phone number, e-mail or account number. Mark synthetic messages with `"synthetic": true`. Then run `npm run train` and `npm run evaluate`.
- **Translate** `src/messages.js` and the rule explanations. A second native speaker must review each new language before it ships, because a wrong safety message can cause harm.

## Before you open a pull request

```bash
npm test
npm run evaluate
node scripts/holdout.js
```

Do not tune rules on `data/holdout-messages.jsonl`; it exists to measure honestly.

The project has no runtime dependencies. Please keep it that way so it runs on low-cost phones and offline.
