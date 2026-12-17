// Removes personal data from text before it is stored, shared or reported.
// Runs fully offline. Order matters: phone numbers are removed before the
// generic long-number rules so a phone is never mislabelled as an ID.

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Nigerian mobile numbers: +234 / 234 / 0 followed by 7, 8 or 9, then 0 or 1, then 8 digits.
// Spaces, dots and dashes between groups are allowed.
const NG_PHONE = /(?:\+?234[\s.-]?|\b0)[789][01](?:[\s.-]?\d){8}\b/g;
// Any other international-looking phone number (+ and 9 to 14 digits).
const INTL_PHONE = /\+\d(?:[\s.-]?\d){8,13}\b/g;
// 11 digits: BVN and NIN are both 11 digits long.
const ELEVEN_DIGITS = /\b\d{11}\b/g;
// 10 digits: Nigerian bank account numbers (NUBAN) are 10 digits long.
const TEN_DIGITS = /\b\d{10}\b/g;
// Card numbers: 13 to 19 digits, optionally grouped.
const CARD = /\b(?:\d[ -]?){13,19}\b/g;

export function redact(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(EMAIL, '[email]')
    .replace(NG_PHONE, '[phone]')
    .replace(INTL_PHONE, '[phone]')
    .replace(CARD, (m) => (m.replace(/\D/g, '').length >= 13 ? '[card-number]' : m))
    .replace(ELEVEN_DIGITS, '[id-number]')
    .replace(TEN_DIGITS, '[account-number]');
}

export function containsPersonalData(text) {
  return redact(text) !== text;
}
