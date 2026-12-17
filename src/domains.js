// Finds links and e-mail addresses in a message and judges where they point.

const SECOND_LEVEL_SUFFIXES = new Set([
  'gov.ng', 'com.ng', 'edu.ng', 'org.ng', 'net.ng', 'sch.ng', 'mil.ng', 'name.ng',
  'co.uk', 'ac.uk', 'org.uk', 'gov.uk', 'co.za', 'ac.za', 'gov.za', 'co.ke', 'ac.ke', 'go.ke',
  'com.gh', 'edu.gh', 'gov.gh', 'com.au', 'edu.au', 'co.in', 'ac.in'
]);

export const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'shorturl.at', 'is.gd', 'tiny.cc',
  'rebrand.ly', 's.id', 'ow.ly', 'buff.ly', 'shorte.st', 'v.gd', 'tr.ee', 't.ly', 'bitly.com'
]);

// Free site builders and hosting. Real programmes rarely run applications from these.
export const FREE_HOSTS = new Set([
  'blogspot.com', 'wixsite.com', 'weebly.com', 'wordpress.com', 'netlify.app', 'vercel.app',
  'github.io', '000webhostapp.com', 'web.app', 'firebaseapp.com', 'glitch.me', 'carrd.co',
  'mystrikingly.com', 'jimdosite.com', 'webflow.io', 'godaddysites.com', 'site123.me'
]);

export const CHAT_HOSTS = new Set(['wa.me', 'chat.whatsapp.com', 'api.whatsapp.com', 't.me', 'telegram.me']);

export const FREE_EMAIL = new Set([
  'gmail.com', 'yahoo.com', 'ymail.com', 'outlook.com', 'hotmail.com', 'live.com', 'aol.com',
  'icloud.com', 'proton.me', 'protonmail.com', 'mail.com', 'gmx.com', 'yandex.com', 'zoho.com'
]);

const URL_PATTERN = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"')\]]*)?)/gi;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})/gi;
const COMMON_TLDS = /\.(com|org|net|ng|gov|edu|info|xyz|online|site|top|io|co|app|me|world|ly|gl|gle|us|uk|za|ke|gh|in|biz|live|club|store|link|click|today|news|website|space|pro|cc|tk|ml|ga|cf|gq|ee)$/i;

export function extractEmails(text) {
  const out = [];
  for (const m of text.matchAll(EMAIL_PATTERN)) out.push(m[0].toLowerCase());
  return out;
}

export function extractHosts(text) {
  const withoutEmails = text.replace(EMAIL_PATTERN, ' ');
  const hosts = [];
  for (const m of withoutEmails.matchAll(URL_PATTERN)) {
    const raw = m[1];
    const hasScheme = /^https?:\/\//i.test(raw);
    const hostPart = raw.replace(/^https?:\/\//i, '').split(/[/:?#]/)[0].toLowerCase().replace(/\.$/, '');
    // Without "http" or "www", only accept common endings, so "e.g." or "Mr.Ade" are not links.
    if (!hasScheme && !hostPart.startsWith('www.') && !COMMON_TLDS.test(hostPart)) continue;
    if (/^\d+(\.\d+)+$/.test(hostPart) && !hasScheme) continue;
    hosts.push(hostPart.replace(/^www\./, ''));
  }
  return [...new Set(hosts)];
}

export function registrableDomain(host) {
  const labels = host.toLowerCase().split('.').filter(Boolean);
  if (labels.length <= 2) return labels.join('.');
  const lastTwo = labels.slice(-2).join('.');
  if (SECOND_LEVEL_SUFFIXES.has(lastTwo)) return labels.slice(-3).join('.');
  return lastTwo;
}

export function isUnder(host, domain) {
  host = host.toLowerCase();
  domain = domain.toLowerCase();
  return host === domain || host.endsWith('.' + domain);
}

export function isOfficialFor(host, programme) {
  return programme.domains.some((d) => isUnder(host, d));
}

export function isGovernmentHost(host) {
  return isUnder(host, 'gov.ng') || isUnder(host, 'gov') || /\.gov\.[a-z]{2}$/.test(host);
}

// A host "looks like" a programme when its name holds one of the programme's
// keywords (letters only) but the host is not one of the programme's domains.
export function looksLike(host, programme) {
  if (isOfficialFor(host, programme)) return false;
  const squashed = host.replace(/[^a-z0-9]/g, '');
  const tokens = [...programme.keywords, ...programme.domains.map((d) => d.split('.')[0])]
    .map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter((k) => k.length >= 4 && k !== 'gov');
  return tokens.some((t) => squashed.includes(t) || nearMatch(squashed, t));
}

// Catches one-letter swaps such as "unlcef" or "chevenning".
function nearMatch(haystack, needle) {
  if (needle.length < 6) return false;
  for (let i = 0; i + needle.length - 1 <= haystack.length; i++) {
    for (const len of [needle.length - 1, needle.length, needle.length + 1]) {
      const slice = haystack.slice(i, i + len);
      if (slice.length === len && editDistance(slice, needle) === 1) return true;
    }
  }
  return false;
}

export function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}
