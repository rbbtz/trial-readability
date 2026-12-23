const test = require('node:test');
const assert = require('node:assert/strict');
const { sentences, syllables, measure, jargon } = require('../src/read.js');
const T = require('../data/trials.js');
test('sentences survive decimals, abbreviations and bullets', () => {
  assert.equal(sentences('Take 2.5 mg daily. It helps.').length, 2);
  assert.equal(sentences('Dr. Lee runs it, e.g. in Queens. Call us.').length, 2);
  assert.equal(sentences('Goals:\n* find a dose\n* check side effects').length, 3);
});
test('syllables of common words', () => {
  for (const [w, n] of [
    ['cat', 1],
    ['treatment', 2],
    ['cancer', 2],
    ['medicine', 3],
    ['table', 2],
    ['study', 2],
    ['patients', 2],
    ['information', 4],
    ['walked', 1],
    ['treated', 2],
  ])
    assert.equal(syllables(w), n, w);
});
test('the formula matches a hand calculation', () => {
  const m = measure('The cat sat on the mat.');
  assert.equal(m.words, 6);
  assert.equal(m.grade, 0);
  const long = measure('Patients need medicine. Cats sat.');
  assert.equal(long.grade, Math.round((0.39 * 2.5 + 11.8 * (8 / 5) - 15.59) * 10) / 10);
});
test('longer phrases win over the words inside them', () => {
  const f = jargon('Efficacy and overall survival in renal disease; adrenal is not renal').map((x) => x.term);
  assert.deepEqual(f.sort(), ['efficacy', 'overall survival', 'renal']);
});
const R = require('../src/read.js');
test('swapping a term keeps capitals and leaves longer words alone', () =>
  assert.equal(
    R.swap('Efficacy and renal-type, renal care.', 'renal', 'kidney') +
      R.swap('Efficacy matters.', 'efficacy', 'how well it works'),
    'Efficacy and renal-type, kidney care.How well it works matters.',
  ));
test('marking a passage loses no text', () => {
  for (const e of T.examples)
    assert.equal(
      R.marked(e.text)
        .map((p) => p.text)
        .join(''),
      e.text,
      e.id,
    );
  assert.equal(R.marked('One cat. Two dogs ran.').filter((p) => p.grade !== undefined).length, 2);
});
