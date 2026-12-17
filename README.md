# Gaskiya

**Check an opportunity before you pay.** Gaskiya (Hausa for "truth") is a free, open-source checker that helps young people in Nigeria spot fake scholarships, jobs, student loans, grants and training offers before they pay a "processing fee" or hand over their BVN, NIN or bank details.

Paste a WhatsApp broadcast, SMS, e-mail or social post. Gaskiya says whether it looks like a scam, explains **why** in plain English or Nigerian Pidgin, points to the programme's real website, and tells the young person what to do next.

Built by Ace-Opportunity, an AI career platform for students, a product of WSTAR Technologies Ltd, Zaria, Nigeria.

## Why it matters

Young people looking for a way forward are the main targets of opportunity fraud. Public agencies keep issuing warnings: the Nigerian Education Loan Fund has warned students that its only portal is nelf.gov.ng and that other sites and pages using its name are fake. A student who pays a N3,500 "processing fee" loses money they cannot spare, and one who sends a BVN or OTP can lose far more. Warnings travel slower than the scam messages, and most checking tools assume a laptop, good data and good English.

## How it works

1. **Warning-sign rules** (16 rules, `src/rules.js`). Each rule is a sign that published scam warnings describe: a fee to apply or be selected, a request for a PIN or OTP, a look-alike website (`nelfund-portal.com.ng`, `unlcef.org-fund.com`), a "government" programme whose link does not end in `.gov.ng`, payment by crypto, gift card or airtime, guaranteed selection, pressure to hurry, forward-to-qualify chains, chat-only contact, shortened links and free website builders. Safety tips such as "there is no application fee" or "never share your OTP" are recognised and not flagged.
2. **Registry of official websites** (`src/registry.js`, also published as `data/official-programmes.json`). Programmes scammers often impersonate, each with its official domains and the public source for them.
3. **A small learned model** (`src/bayes.js`): a naive Bayes text classifier trained on labelled messages. It adds a quarter of the score and can raise a "be careful" warning, but it can never mark a message high risk on its own. Explainable rules stay in charge.
4. **Privacy by design.** Everything runs on the user's device: in the phone's browser, with no account and no server. Phone numbers, e-mails, BVN, NIN, account and card numbers are removed (`src/redact.js`) before anything is reported.
5. **Open data.** Users can make an anonymous report (`src/report.js`, schema in `docs/report-schema.json`). `scripts/stats.js` turns reports into public statistics (by channel, state, month, warning sign and scam domain) that hold no message text.

Results come in three levels: **High risk**, **Be careful**, **No warning signs found**. Gaskiya never says a message is "safe"; it always tells the user to confirm on the official website.

## Try it

```bash
# no install needed beyond Node.js 18 or newer
node cli.js "Student loan 2027! Pay N3,500 processing fee at nelfund-portal.com.ng"
node cli.js --lang pcm "Free maths lessons on Saturday in room 4"
node cli.js --json --file message.txt
npm test            # 21 tests
npm run serve       # web app on http://localhost:8080
```

The web app is a static site (`index.html`, `app.js`, `src/`). It can be hosted free on GitHub Pages and keeps working offline after the first visit.

As a library:

```js
import { analyze, formatPlain } from './src/index.js';
const result = analyze(message, { lang: 'pcm' });
console.log(result.level, result.signals);
console.log(formatPlain(result)); // short reply for SMS or WhatsApp
```

## How well it works so far

Measured on synthetic messages written by the team, modelled on scam patterns reported in Nigerian media and agency warnings. These numbers show the method works; real accuracy will be measured on real messages during the pilot.

| Test | Messages | Scams flagged | False alarms |
|---|---|---|---|
| Seed set, 5-fold cross-validation (`npm run evaluate`) | 100 (50 scams) | 50 of 50 | 0 of 50 |
| Held-out set, never used for training or tuning (`node scripts/holdout.js`) | 40 (20 scams) | 20 of 20 | 0 of 20 |

The seed set was also used to set the rule weights, so its numbers are optimistic. See `docs/evaluation.json` and `docs/holdout.json`.

## Roadmap

- Hausa, Yoruba and Igbo, written and checked by native speakers.
- A WhatsApp and SMS line, so young people without data or a smartphone can forward a message and get the answer back (`formatPlain` already produces the reply).
- A public dashboard of the anonymous statistics, and a shared list of confirmed scam domains for schools, NGOs and youth platforms.
- Integration as the safety layer of Ace-Opportunity and an API other youth-opportunity platforms can use.
- A model retrained on real, consented, anonymised reports, with accuracy published every quarter.

## Licences

- Code: MIT (`LICENSE`).
- Data in `data/` (registry, seed and held-out messages, statistics): Creative Commons Attribution 4.0 (`data/LICENSE.md`).

## Contributing

Corrections to the registry and new warning-sign rules are welcome. Read `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `PRIVACY.md` and `SECURITY.md`.
