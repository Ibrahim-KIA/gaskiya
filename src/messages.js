// Interface text in English (en) and Nigerian Pidgin (pcm).
// Hausa, Yoruba and Igbo are planned with native-speaker reviewers;
// see CONTRIBUTING.md before adding a language.

export const LANGUAGES = ['en', 'pcm'];

export const TEXT = {
  en: {
    level: {
      high: 'High risk: this looks like a scam',
      medium: 'Be careful: check this before you act',
      low: 'No warning signs found'
    },
    lowNote: 'No checker is perfect. Before you apply, confirm it on the organisation\'s official website.',
    reasonsTitle: 'Why',
    adviceTitle: 'What to do',
    advice: [
      'Do not pay any money to apply, register or be selected.',
      'Never share your PIN, OTP, password or card details with anyone.',
      'Type the organisation\'s website address yourself instead of clicking the link.',
      'Ask a teacher, parent or someone you trust before you share personal details.'
    ],
    official: 'Official website',
    disclaimer: 'Gaskiya checks for warning signs. It cannot prove that an opportunity is real.'
  },
  pcm: {
    level: {
      high: 'Danger: dis one resemble scam',
      medium: 'Shine your eye: check am well before you do anything',
      low: 'We no see any warning sign'
    },
    lowNote: 'No checker dey perfect. Before you apply, confirm am for the organisation official website.',
    reasonsTitle: 'Why',
    adviceTitle: 'Wetin you go do',
    advice: [
      'No pay any money to apply, register or make dem select you.',
      'No ever give anybody your PIN, OTP, password or card details.',
      'Type the organisation website address by yourself, no click the link.',
      'Ask your teacher, parent or person wey you trust before you give your personal details.'
    ],
    official: 'Official website',
    disclaimer: 'Gaskiya dey check for warning signs. E no fit prove say opportunity na real.'
  }
};

export function t(lang) {
  return TEXT[lang] || TEXT.en;
}
