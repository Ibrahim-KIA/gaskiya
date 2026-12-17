import { analyze } from './src/analyze.js';
import { createReport } from './src/report.js';

const UI = {
  en: { tag: 'Got a message about a scholarship, job, loan or grant? Check it before you pay or share your details.', paste: 'Paste the message here', check: 'Check it', clear: 'Clear', privacy: 'Your message is checked on this phone. Nothing is sent anywhere.', reportTitle: 'Help others: make an anonymous report', reportHelp: 'Phone numbers, e-mails and ID or account numbers are removed. Copy the report and send it to the Ace-Opportunity team or your school\'s opportunity desk.', copyReport: 'Copy anonymous report', copied: 'Copied.', empty: 'Paste a message first.' },
  pcm: { tag: 'You get message about scholarship, work, loan or grant? Check am before you pay or give your details.', paste: 'Paste the message for here', check: 'Check am', clear: 'Clear am', privacy: 'Na for dis phone we dey check your message. We no dey send am go anywhere.', reportTitle: 'Help others: send report wey no get your name', reportHelp: 'We go remove phone number, email, ID and account number. Copy the report send am give Ace-Opportunity team or your school opportunity desk.', copyReport: 'Copy the report', copied: 'E don copy.', empty: 'Paste message first.' }
};

const $ = (id) => document.getElementById(id);
let last = null;

function setLang(lang) {
  document.documentElement.lang = lang === 'pcm' ? 'pcm' : 'en';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = UI[lang][el.dataset.i18n];
  if (last) run();
}

function list(el, items) {
  el.replaceChildren(...items.map((text) => { const li = document.createElement('li'); li.textContent = text; return li; }));
}

function run() {
  const lang = $('lang').value;
  const text = $('msg').value.trim();
  if (!text) { $('msg').placeholder = UI[lang].empty; $('msg').focus(); return; }
  const r = analyze(text, { lang });
  last = r;
  $('result').hidden = false;
  $('result').className = `level-${r.level}`;
  $('headline').textContent = r.headline;
  $('meter').firstElementChild.style.width = `${Math.max(4, r.score)}%`;
  $('meter').setAttribute('aria-label', `Risk ${r.score} out of 100`);
  $('whyTitle').textContent = r.signals.length ? (lang === 'pcm' ? 'Why' : 'Why') : '';
  list($('why'), r.signals.map((s) => s.explanation).concat(r.reassurance ? [r.reassurance.explanation] : []));
  $('note').textContent = r.note || '';
  list($('official'), r.programmes.map((p) => `Official website, ${p.name}: ${p.officialDomains.filter((d) => d !== 'gov.ng').join(', ') || 'ends in .gov.ng'}`));
  $('adviceTitle').textContent = lang === 'pcm' ? 'Wetin you go do' : 'What to do';
  list($('advice'), r.advice);
  $('disclaimer').textContent = r.disclaimer;
  $('reportOut').textContent = '';
}

$('check').addEventListener('click', run);
$('clear').addEventListener('click', () => { $('msg').value = ''; $('result').hidden = true; last = null; });
$('lang').addEventListener('change', (e) => setLang(e.target.value));
$('makeReport').addEventListener('click', async () => {
  if (!last) return;
  const report = createReport(last, { channel: $('channel').value });
  const json = JSON.stringify(report, null, 2);
  $('reportOut').textContent = json;
  try { await navigator.clipboard.writeText(json); $('reportOut').textContent += `\n\n${UI[$('lang').value].copied}`; } catch { /* the report stays on screen to copy by hand */ }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
