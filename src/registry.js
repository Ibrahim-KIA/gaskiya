// Curated list of programmes that scammers often impersonate when they target
// young Nigerians, with the official web domains each programme uses.
// Every entry names the public source used to confirm the domain.
// To add or correct an entry, open a pull request with a source link.

export const PROGRAMMES = [
  {
    id: 'nelfund',
    name: 'Nigerian Education Loan Fund (NELFUND)',
    keywords: ['nelfund', 'nelf', 'student loan', 'students loan', 'education loan fund'],
    domains: ['nelf.gov.ng'],
    kind: 'loan',
    government: true,
    source: 'NELFUND public notice, reported by Channels TV, 8 March 2025: "the ONLY official portal for student loan applications is www.nelf.gov.ng"'
  },
  {
    id: 'unicef',
    name: 'UNICEF',
    keywords: ['unicef'],
    domains: ['unicef.org', 'unicefventurefund.org'],
    kind: 'organisation',
    government: false,
    source: 'unicef.org'
  },
  {
    id: 'yoma',
    name: 'Yoma (youth opportunity platform backed by UNICEF and partners)',
    keywords: ['yoma'],
    domains: ['yoma.world'],
    kind: 'platform',
    government: false,
    source: 'yoma.world'
  },
  {
    id: 'tef',
    name: 'Tony Elumelu Foundation Entrepreneurship Programme',
    keywords: ['tony elumelu', 'elumelu', 'tef grant', 'tefconnect'],
    domains: ['tonyelumelufoundation.org', 'tefconnect.com'],
    kind: 'grant',
    government: false,
    source: 'tonyelumelufoundation.org programme page, which links to tefconnect.com'
  },
  {
    id: 'mastercard-foundation',
    name: 'Mastercard Foundation',
    keywords: ['mastercard foundation', 'mastercard scholars'],
    domains: ['mastercardfdn.org'],
    kind: 'scholarship',
    government: false,
    source: 'mastercardfdn.org'
  },
  {
    id: 'chevening',
    name: 'Chevening Scholarships',
    keywords: ['chevening'],
    domains: ['chevening.org'],
    kind: 'scholarship',
    government: false,
    source: 'chevening.org'
  },
  {
    id: 'ptdf',
    name: 'Petroleum Technology Development Fund (PTDF) scholarships',
    keywords: ['ptdf', 'petroleum technology development fund'],
    domains: ['ptdf.gov.ng'],
    kind: 'scholarship',
    government: true,
    source: 'ptdf.gov.ng'
  },
  {
    id: 'jamb',
    name: 'Joint Admissions and Matriculation Board (JAMB)',
    keywords: ['jamb', 'utme'],
    domains: ['jamb.gov.ng'],
    kind: 'admission',
    government: true,
    source: 'jamb.gov.ng'
  },
  {
    id: 'nysc',
    name: 'National Youth Service Corps (NYSC)',
    keywords: ['nysc', 'corps member', 'corper'],
    domains: ['nysc.gov.ng'],
    kind: 'government',
    government: true,
    source: 'nysc.gov.ng'
  },
  {
    id: 'npower',
    name: 'N-Power',
    keywords: ['npower', 'n-power', 'n power'],
    domains: ['gov.ng'],
    kind: 'government',
    government: true,
    source: 'Federal Government programme; any official portal sits under .gov.ng'
  },
  {
    id: 'google',
    name: 'Google programmes and scholarships',
    keywords: ['google scholarship', 'google for startups', 'google internship', 'google career certificate', 'google africa'],
    domains: ['google.com', 'withgoogle.com', 'goo.gle', 'grow.google'],
    kind: 'company',
    government: false,
    source: 'google.com'
  },
  {
    id: 'microsoft',
    name: 'Microsoft programmes',
    keywords: ['microsoft scholarship', 'microsoft internship', 'microsoft learn', 'imagine cup'],
    domains: ['microsoft.com', 'imaginecup.microsoft.com'],
    kind: 'company',
    government: false,
    source: 'microsoft.com'
  },
  {
    id: 'alx',
    name: 'ALX Africa',
    keywords: ['alx'],
    domains: ['alxafrica.com'],
    kind: 'training',
    government: false,
    source: 'alxafrica.com'
  }
];

// Words that show a message is claiming to come from the Nigerian Federal or a State Government.
export const GOVERNMENT_CLAIMS = [
  'federal government', 'fg grant', 'fg loan', 'federal ministry', 'state government',
  'presidential', 'presidency', 'tinubu', 'humanitarian ministry', 'cbn grant', 'central bank of nigeria'
];

export function findProgrammes(lowerText) {
  return PROGRAMMES.filter((p) => p.keywords.some((k) => containsWord(lowerText, k)));
}

function containsWord(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
}
