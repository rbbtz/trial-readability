/* Reading level of a passage. No page code, so the same file scores the saved trials and the box on the page. */
((root) => {
  const ABBREV = /\b(?:Dr|Mr|Mrs|Ms|vs|e\.g|i\.e|etc|approx|No|Fig|al|St|U\.S)\.$/i;

  // Bullets and headings count as sentences. A period inside a number or after an abbreviation does not end one.
  function sentences(text) {
    const out = [];
    for (const line of text.replace(/\r/g, '').split(/\n+|(?:^|\s)[*•]\s+/)) {
      let part = '';
      for (const piece of line.trim().split(/(?<=[.!?][)"\u201d]?)\s+(?=[A-Z0-9("\u201c])/)) {
        part = part ? `${part} ${piece}` : piece;
        if (ABBREV.test(part)) continue;
        if (words(part).length) out.push(part.trim());
        part = '';
      }
      if (words(part).length) out.push(part.trim());
    }
    return out;
  }
  function words(text) {
    return text.match(/[A-Za-z][A-Za-z'\u2019-]*/g) || [];
  }

  // An estimate, as every syllable counter without a dictionary is.
  function syllables(word) {
    const w = word
      .toLowerCase()
      .replace(/['\u2019]s?$/, '')
      .replace(/[^a-z]/g, '');
    if (!w) return 1;
    if (w.length <= 3) return 1;
    let n = (w.replace(/(?:[^laeiouy]es|[^aeioudt]ed|[^laeiouy]e)$/, (m) => m[0]).match(/[aeiouy]+/g) || [])
      .length;
    // Two vowels said separately, as in "trial", but not when they follow t, c or g, as in "initial".
    if (/(?:(?<![tcgs])ia|(?<![tcgs])io(?!n)|iu|(?<!g)eo(?!ple)|ua[^r]|[^q]uou)/.test(w)) n += 1;
    return Math.max(1, n);
  }

  // Flesch-Kincaid grade: longer sentences and longer words need more years of school.
  function measure(text) {
    const s = sentences(text),
      w = words(text);
    if (!w.length) return { grade: 0, words: 0, sentences: 0 };
    const syl = w.reduce(
      (n, x) =>
        n +
        x
          .split('-')
          .filter(Boolean)
          .reduce((m, y) => m + syllables(y), 0),
      0,
    );
    const grade = 0.39 * (w.length / s.length) + 11.8 * (syl / w.length) - 15.59;
    return { grade: Math.max(0, Math.round(grade * 10) / 10), words: w.length, sentences: s.length };
  }

  const PLAIN = {
    randomized: 'assigned by chance',
    randomised: 'assigned by chance',
    'placebo-controlled': 'compared with a treatment that has no drug in it',
    'double-blind': 'neither you nor the doctor knows which treatment you get',
    efficacy: 'how well it works',
    tolerability: 'how well people can stand it',
    'adverse events': 'side effects',
    'adverse event': 'side effect',
    toxicity: 'harmful effects',
    toxicities: 'harmful effects',
    administered: 'given',
    administration: 'giving',
    subcutaneous: 'under the skin',
    subcutaneously: 'under the skin',
    intravenous: 'into a vein',
    intravenously: 'into a vein',
    orally: 'by mouth',
    pharmacokinetics: 'how the body handles the drug',
    pharmacokinetic: 'how the body handles the drug',
    pharmacodynamics: 'what the drug does to the body',
    metastatic: 'has spread',
    refractory: 'did not respond to treatment',
    relapsed: 'came back',
    recurrent: 'came back',
    malignancy: 'cancer',
    malignancies: 'cancers',
    neoplasm: 'tumor',
    neoplasms: 'tumors',
    hypertension: 'high blood pressure',
    'myocardial infarction': 'heart attack',
    renal: 'kidney',
    hepatic: 'liver',
    pulmonary: 'lung',
    cardiac: 'heart',
    etiology: 'cause',
    prognosis: 'likely outcome',
    morbidity: 'illness',
    mortality: 'death',
    ambulatory: 'able to walk',
    pediatric: 'children',
    cohort: 'group',
    monotherapy: 'one drug by itself',
    'in combination with': 'together with',
    'prior to': 'before',
    'subsequent to': 'after',
    utilize: 'use',
    utilizing: 'using',
    'in order to': 'to',
    evaluate: 'test',
    assess: 'check',
    determine: 'find out',
    investigate: 'study',
    baseline: 'the start',
    'dose escalation': 'raising the dose step by step',
    'progression-free survival': 'time before the disease gets worse',
    'overall survival': 'how long people live',
    'standard of care': 'usual treatment',
    biomarker: 'a sign measured in the body',
    biomarkers: 'signs measured in the body',
    intervention: 'treatment or program',
    feasibility: 'whether it can be done',
  };
  const ORDERED = Object.keys(PLAIN).sort((a, b) => b.length - a.length);
  function jargon(text) {
    const found = [];
    let rest = text.toLowerCase();
    for (const term of ORDERED) {
      const re = new RegExp(`(?<![a-z-])${term}(?![a-z-])`, 'g');
      if (re.test(rest)) {
        found.push({ term, plain: PLAIN[term] });
        rest = rest.replace(re, ' ');
      }
    }
    return found;
  }

  // Swap one term for its plainer wording everywhere, keeping a capital letter at the start.
  function swap(text, term, plain) {
    return text.replace(new RegExp(`(?<![A-Za-z-])${term}(?![A-Za-z-])`, 'gi'), (m) =>
      m[0] !== m[0].toLowerCase() ? plain[0].toUpperCase() + plain.slice(1) : plain,
    );
  }
  // Break the passage into scored sentences and the text between them, so the page can color each one in place.
  function marked(text) {
    const out = [];
    let at = 0;
    for (const s of sentences(text)) {
      const re = new RegExp(
          s
            .split(/\s+/)
            .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('\\s+'),
        ),
        m = re.exec(text.slice(at));
      if (!m) continue;
      const from = at + m.index;
      if (from > at) out.push({ text: text.slice(at, from) });
      out.push({ text: m[0], grade: measure(m[0]).grade, words: words(m[0]).length });
      at = from + m[0].length;
    }
    if (at < text.length) out.push({ text: text.slice(at) });
    return out;
  }
  const minutes = (n) => n / 150; // a comfortable pace for reading aloud, in words per minute

  const api = { swap, marked, minutes, sentences, words, syllables, measure, jargon };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Read = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
