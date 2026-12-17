// A small multinomial naive Bayes text classifier. No dependencies, so it
// runs on a basic Android phone's browser with no internet connection.

const STOP = new Set(['the', 'and', 'for', 'you', 'your', 'are', 'this', 'that', 'with', 'our', 'will', 'can', 'from', 'all', 'have', 'has', 'not', 'any', 'who', 'its', 'was', 'his', 'her', 'their', 'them', 'they', 'into', 'about', 'also', 'more']);

export function tokenize(text) {
  const normal = String(text)
    .toLowerCase()
    .replace(/https?:\/\/\S+|(?:www\.)?[a-z0-9-]+\.(?:com|org|net|ng|xyz|online|site|top|info|io|app|me|world|ly|gle|link|click)\b\S*/g, ' zzlink ')
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g, ' zzemail ')
    .replace(/(?:₦|#|\$|£|€|ngn|usd)\s?\d[\d,.]*k?/g, ' zzmoney ')
    .replace(/\d[\d,.]*/g, ' zznum ');
  const words = normal.match(/[a-z]{2,}/g) || [];
  const kept = words.filter((w) => !STOP.has(w));
  const bigrams = [];
  for (let i = 0; i + 1 < kept.length; i++) bigrams.push(`${kept[i]}_${kept[i + 1]}`);
  return kept.concat(bigrams);
}

export function train(examples) {
  const model = { classes: ['legit', 'scam'], docs: { legit: 0, scam: 0 }, counts: { legit: {}, scam: {} }, totals: { legit: 0, scam: 0 }, vocab: 0 };
  const vocab = new Set();
  for (const { text, label } of examples) {
    if (!(label in model.docs)) throw new Error(`Unknown label "${label}". Use "legit" or "scam".`);
    model.docs[label]++;
    for (const t of tokenize(text)) {
      model.counts[label][t] = (model.counts[label][t] || 0) + 1;
      model.totals[label]++;
      vocab.add(t);
    }
  }
  model.vocab = vocab.size;
  return model;
}

// Returns the probability (0 to 1) that the text is a scam.
export function predict(model, text) {
  const tokens = tokenize(text);
  const totalDocs = model.docs.legit + model.docs.scam;
  if (totalDocs === 0) return 0.5;
  const logp = {};
  for (const c of model.classes) {
    let lp = Math.log((model.docs[c] + 1) / (totalDocs + 2));
    const denom = model.totals[c] + model.vocab + 1;
    for (const t of tokens) {
      if (!(t in model.counts.legit) && !(t in model.counts.scam)) continue; // unseen words carry no signal
      lp += Math.log(((model.counts[c][t] || 0) + 1) / denom);
    }
    logp[c] = lp;
  }
  const diff = logp.legit - logp.scam;
  return 1 / (1 + Math.exp(diff));
}
