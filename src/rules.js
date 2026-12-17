// Warning signs of a fake opportunity. Each rule explains itself in plain
// English ("en") and Nigerian Pidgin ("pcm"), so a young person sees why.
// Weights are points out of 100; they were set by hand from published scam
// warnings and checked against the seed dataset (see scripts/evaluate.js).

import { isOfficialFor, looksLike, isGovernmentHost, URL_SHORTENERS, FREE_HOSTS, CHAT_HOSTS, FREE_EMAIL, registrableDomain } from './domains.js';

const MONEY = String.raw`(?:₦|#|n|ngn|naira|\$|usd|£|€)\s?\d[\d,.]*k?|\d[\d,.]*k?\s?(?:naira|ngn|usd|dollars?)`;

const re = (s, flags = 'i') => new RegExp(s, flags);

const FEE_WORDS = re(String.raw`\b(registration|processing|application|form|clearance|verification|activation|delivery|logistics|admin(?:istrative)?|handling|approval|enrol?ment|screening|portal|insurance|release|transfer|tax|vat|stamp duty|onboarding|slot|reservation)\s+(fee|fees|charge|charges|levy|cost|costs)\b`);
const PAY_MONEY = re(String.raw`\b(pay|send|transfer|deposit|remit|make payment of|payment of)\b[^.\n]{0,40}(${MONEY})`);
const BUY_FORM = re(String.raw`\b(buy|purchase|obtain)\b[^.\n]{0,30}\bforms?\b[^.\n]{0,30}\b(for|at)\s+(${MONEY})`);
const PAY_BEFORE = re(String.raw`\b(pay|payment|transfer)\b[^.\n]{0,60}\b(before|to (?:get|receive|claim|unlock|secure|activate|qualify|be (?:shortlisted|selected|considered)))\b`);
const SECRET_WORDS = re(String.raw`\b(otp|one[- ]time password|atm pin|card pin|pin number|cvv|password|card number|card details|token code)\b`);
const ID_WORDS = re(String.raw`\b(bvn|bank verification number|nin|national identification number|account number|account details|bank details)\b`);
const ID_REQUEST = re(String.raw`\b(send|share|provide|submit|drop|forward|input|enter|text|whatsapp|reply with|reply us with)\b[^.\n]{0,40}\b(bvn|bank verification number|nin|account number|account details|bank details)\b|\b(bvn|nin|account number|account details|bank details)\b[^.\n]{0,30}\b(to|via|on)\s+(whatsapp|this number|dm|inbox|telegram|the agent|our agent)`);
const GUARANTEE = re(String.raw`\b(guaranteed?|100\s?%|no interview|automatic(?:ally)? (?:selected|approved|qualif(?:y|ied))|already (?:been )?(?:selected|approved|shortlisted)|you have (?:been )?(?:selected|chosen|shortlisted|approved)|you (?:have )?won|congratulations?[,! ]+(?:you|dear))\b`);
const URGENCY = re(String.raw`\b(within (?:24|48|12|6|2|1) ?(?:hours?|hrs?)|today only|ends today|closes today|expires today|limited slots?|few slots|last chance|hurry|act now|urgent(?:ly)?|immediately|first \d+ (?:people|applicants|persons|students)|before it'?s too late|only \d+ slots?)\b`);
const CHAT_ONLY = re(String.raw`\b(whatsapp (?:me|us|the admin|this number)|chat (?:me|us) (?:up|on whatsapp)|dm (?:me|us|now)|inbox (?:me|us)|message (?:me|the admin) on whatsapp|contact (?:the )?(?:admin|agent|coordinator) on (?:whatsapp|telegram))\b`);
const EARN_FAST = re(String.raw`\b(earn|make|receive|get paid)\b[^.\n]{0,30}(${MONEY})[^.\n]{0,25}\b(daily|per day|a day|every day|everyday|weekly|every week|per week|hourly|per hour|instantly)\b`);
const NO_REQUIREMENTS = re(String.raw`\b(no experience (?:needed|required)|no qualifications?(?: needed| required)?|no requirements?|no ielts|no degree needed|anybody can apply|everyone qualifies|all nigerians? (?:qualify|are eligible))\b`);
const FORWARD_CHAIN = re(String.raw`\b(forward (?:this|it) to|share (?:this|it) (?:to|with|in) \d+|send (?:this|it) to \d+|share to \d+ groups?|share with (?:all )?your (?:friends|contacts|groups) to (?:qualify|activate|be eligible|unlock)|forward (?:it |this )?to (?:all )?your (?:friends|contacts|groups))\b`);
const CRYPTO_GIFTCARD = re(String.raw`\b(bitcoin|btc|usdt|crypto(?:currency)?|gift ?cards?|itunes card|steam card|amazon card|recharge card|airtime)\b`);
const PAY_WORD = re(String.raw`\b(pay|send|buy|purchase|transfer|load)\b`);

export const RULES = [
  {
    id: 'asks_for_secret_codes',
    weight: 45,
    test: (c) => matchUnnegated(SECRET_WORDS, c.lower),
    en: 'It asks for a PIN, OTP, password or card details. No real programme ever needs these.',
    pcm: 'Dem dey ask for your PIN, OTP, password or card details. No real programme go ever ask for dis one.'
  },
  {
    id: 'upfront_fee',
    weight: 35,
    test: (c) => matchUnnegated(FEE_WORDS, c.lower) || matchUnnegated(PAY_MONEY, c.lower) || matchUnnegated(PAY_BEFORE, c.lower) || matchUnnegated(BUY_FORM, c.lower),
    en: 'It asks you to pay money first. Real scholarships, grants, loans and jobs do not charge you to apply or to be selected.',
    pcm: 'Dem wan make you pay money first. Real scholarship, grant, loan or work no dey collect money make you apply or make dem select you.'
  },
  {
    id: 'payment_by_crypto_or_cards',
    weight: 25,
    test: (c) => (PAY_WORD.test(c.lower) ? matchUnnegated(CRYPTO_GIFTCARD, c.lower) : null),
    en: 'It mentions paying with crypto, gift cards or airtime. Scammers use these because the money cannot be traced or returned.',
    pcm: 'Dem talk say make you pay with crypto, gift card or airtime. Scammers like am because nobody fit trace am or return the money.'
  },
  {
    id: 'asks_for_bank_or_id_numbers',
    weight: 28,
    test: (c) => matchUnnegated(ID_REQUEST, c.lower),
    en: 'It asks you to send your BVN, NIN or bank details by message. Only give these on an official website you typed in yourself.',
    pcm: 'Dem wan make you send your BVN, NIN or bank details for message. Only put am for official website wey you type by yourself.'
  },
  {
    id: 'lookalike_website',
    weight: 40,
    test: (c) => {
      for (const host of c.hosts) {
        for (const p of c.allProgrammes) if (looksLike(host, p)) return `${host} imitates ${p.name}`;
      }
      return null;
    },
    en: 'A link looks like a well-known programme\'s website but is not its real address. Fake look-alike sites are a common trick.',
    pcm: 'One link resemble the website of one big programme, but na fake address. Dem dey copy name make e look real.'
  },
  {
    id: 'government_programme_not_on_gov_ng',
    weight: 35,
    test: (c) => {
      const claimsGov = c.govClaim || c.programmes.some((p) => p.government);
      if (!claimsGov || c.hosts.length === 0) return null;
      const linkHosts = c.hosts.filter((h) => !CHAT_HOSTS.has(h));
      if (linkHosts.length === 0) return 'only a chat link is given for a government programme';
      return linkHosts.some((h) => isGovernmentHost(h)) ? null : linkHosts.join(', ');
    },
    en: 'It claims to be a Nigerian government programme, but the link does not end in .gov.ng.',
    pcm: 'Dem say na government programme, but the link no end with .gov.ng.'
  },
  {
    id: 'brand_without_official_link',
    weight: 22,
    test: (c) => {
      const named = c.programmes.filter((p) => !p.government);
      const linkHosts = c.hosts.filter((h) => !CHAT_HOSTS.has(h));
      if (named.length === 0 || linkHosts.length === 0) return null;
      const anyOfficial = linkHosts.some((h) => named.some((p) => isOfficialFor(h, p)));
      return anyOfficial ? null : `${named.map((p) => p.name).join(', ')} named, but links go to ${linkHosts.join(', ')}`;
    },
    en: 'It names a well-known organisation, but none of its links go to that organisation\'s official website.',
    pcm: 'Dem call the name of one big organisation, but none of the link go their official website.'
  },
  {
    id: 'free_email_for_organisation',
    weight: 14,
    test: (c) => {
      if (c.programmes.length === 0 && !c.govClaim) return null;
      const free = c.emails.find((e) => FREE_EMAIL.has(e.split('@')[1]));
      return free ? free.split('@')[1] : null;
    },
    en: 'It claims to come from an organisation but uses a free e-mail address such as Gmail or Yahoo.',
    pcm: 'Dem say na big organisation, but dem dey use free email like Gmail or Yahoo.'
  },
  {
    id: 'guaranteed_selection',
    weight: 15,
    test: (c) => match(GUARANTEE, c.lower),
    en: 'It promises you are already selected or guaranteed a place. Real programmes choose people after they apply.',
    pcm: 'Dem dey promise say dem don select you or say e sure. Real programme dey select people after dem apply.'
  },
  {
    id: 'earn_fast',
    weight: 18,
    test: (c) => match(EARN_FAST, c.lower),
    en: 'It promises quick daily or weekly earnings. That is a common sign of fake jobs and money-doubling schemes.',
    pcm: 'Dem dey promise quick money every day or every week. Na so fake work and money-doubling dey talk.'
  },
  {
    id: 'no_requirements',
    weight: 10,
    test: (c) => match(NO_REQUIREMENTS, c.lower),
    en: 'It says there are no requirements at all. Real opportunities say clearly who can apply.',
    pcm: 'Dem say no requirement at all. Real opportunity dey talk clear who fit apply.'
  },
  {
    id: 'pressure_to_hurry',
    weight: 10,
    test: (c) => match(URGENCY, c.lower),
    en: 'It pushes you to act fast. Pressure stops people from checking.',
    pcm: 'Dem dey rush you. Dem no want make you get time check am well.'
  },
  {
    id: 'forward_to_qualify',
    weight: 12,
    test: (c) => match(FORWARD_CHAIN, c.lower),
    en: 'It asks you to forward the message to friends or groups to qualify. Real programmes never ask this.',
    pcm: 'Dem say make you forward am give friends or groups before you qualify. Real programme no dey do like dis.'
  },
  {
    id: 'chat_only_contact',
    weight: 10,
    test: (c) => match(CHAT_ONLY, c.lower) || (c.hosts.length > 0 && c.hosts.every((h) => CHAT_HOSTS.has(h)) ? c.hosts.join(', ') : null),
    en: 'The only way to apply is through WhatsApp, Telegram or a direct message, not an official website.',
    pcm: 'Na only WhatsApp, Telegram or DM dem give you to apply, no official website.'
  },
  {
    id: 'shortened_link',
    weight: 10,
    test: (c) => c.hosts.find((h) => URL_SHORTENERS.has(registrableDomain(h)) || URL_SHORTENERS.has(h)) || null,
    en: 'It uses a shortened link that hides the real website address.',
    pcm: 'Dem use short link wey hide the real website address.'
  },
  {
    id: 'free_website_builder',
    weight: 8,
    test: (c) => c.hosts.find((h) => FREE_HOSTS.has(registrableDomain(h))) || null,
    en: 'The link is on a free website builder. Large programmes use their own website.',
    pcm: 'The link dey for free website. Big programme dey use their own website.'
  }
];

// Counts against risk when every web link goes to the official site of the programme named.
export const REASSURANCE = {
  id: 'links_go_to_official_site',
  weight: -20,
  test: (c) => {
    const linkHosts = c.hosts.filter((h) => !CHAT_HOSTS.has(h));
    if (c.programmes.length === 0 || linkHosts.length === 0) return null;
    return linkHosts.every((h) => c.programmes.some((p) => isOfficialFor(h, p))) ? linkHosts.join(', ') : null;
  },
  en: 'Every link goes to the official website of the programme it names.',
  pcm: 'All the link dey go the official website of the programme wey dem mention.'
};

function match(regex, text) {
  const m = text.match(regex);
  return m ? m[0].trim() : null;
}

// Words that turn a warning sign into a safety tip, as in "there is NO
// application fee" or "never share your OTP".
const NEGATION = /\b(no|not|never|without|free of|don'?t|do not|doesn'?t|does not|won'?t|will not|nobody|no one|beware of|avoid|ignore|zero)\b[^.!?\n]{0,25}$/;

// Like match(), but skips a hit when a negation sits just before it in the same sentence.
function matchUnnegated(regex, text) {
  const global = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : regex.flags + 'g');
  for (const m of text.matchAll(global)) {
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    if (!NEGATION.test(before)) return m[0].trim();
  }
  return null;
}
