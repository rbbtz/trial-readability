(function () {
  const { measure, sentences, words, jargon } = window.Read, T = window.TRIALS, $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const TARGET = 9; // an eighth-grade level means a score below 9
  const grades = T.scored.map((t) => t[1]), easy = grades.filter((g) => g < TARGET).length;
  const median = [...grades].sort((a, b) => a - b)[Math.floor(grades.length / 2)];
  const n = (x) => x.toLocaleString('en-US');
  $('headline').textContent = `${easy} of ${n(grades.length)} New York trial summaries read at an eighth-grade level`;
  $('lede').textContent = `Each summary is a study's public introduction. The typical one scores at grade ${Math.round(median)}, past the end of college.`;

  const bins = Array.from({ length: 31 }, (_, g) => grades.filter((x) => Math.min(30, Math.floor(x)) === g).length), top = Math.max(...bins);
  $('chart').replaceChildren(...bins.map((c, g) => { const b = el('i', '', g < TARGET ? 'ok' : ''); b.style.height = `${(c / top) * 100}%`; b.title = `Grade ${g}${g === 30 ? ' or higher' : ''}: ${c} studies`; if (g % 4 === 0 || g === 30) b.append(el('span', g === 30 ? '30+' : g)); return b; }));
  $('chart').setAttribute('aria-label', `Studies by reading grade. ${easy} score below grade 9. The middle score is ${median}.`);
  $('charttext').textContent = `Green is grade 8 and below. The National Institutes of Health recommends an eighth-grade level for patient materials, and the American Medical Association recommends sixth. ${n(T.total - grades.length)} summaries under 30 words were left out because short text scores unreliably.`;

  function score() {
    const text = $('text').value, m = measure(text);
    if (!m.words) { $('score').textContent = ''; $('verdict').textContent = 'Paste a summary to score it.'; $('hard').replaceChildren(); $('plain').replaceChildren(); return; }
    $('score').textContent = `Grade ${m.grade}`; $('score').className = `score ${m.grade < TARGET ? 'ok' : 'high'}`;
    const harder = grades.filter((g) => g > m.grade).length;
    $('verdict').textContent = `${m.words} words in ${m.sentences} ${m.sentences === 1 ? 'sentence' : 'sentences'}. Easier to read than ${Math.round((harder / grades.length) * 100)}% of the New York studies.`;
    const list = sentences(text).map((s) => ({ s, g: measure(s).grade, w: words(s).length })).filter((x) => x.g >= TARGET && x.w >= 5).sort((a, b) => b.g - a.g).slice(0, 5);
    $('hard').replaceChildren(...(list.length ? list.map((x) => { const li = el('li', x.s); li.append(el('small', `Grade ${x.g}, ${x.w} words${x.w > 25 ? '. Try splitting it.' : ''}`)); return li; }) : [el('li', 'None above grade 8.')]));
    const j = jargon(text);
    $('plain').replaceChildren(...(j.length ? j.map((x) => { const li = el('li'); li.append(el('b', x.term), ` could be "${x.plain}"`); return li; }) : [el('li', 'None from this list.')]));
  }
  T.examples.forEach((e, i) => { const o = el('option', `Grade ${e.grade}: ${e.title}`); o.value = i; $('example').append(o); });
  const pick = (i) => { $('text').value = T.examples[i].text; $('status').textContent = ''; score(); };
  $('example').addEventListener('change', (e) => pick(e.target.value)); $('text').addEventListener('input', score);
  $('find').addEventListener('submit', async (e) => {
    e.preventDefault(); const id = $('nct').value.trim().toUpperCase();
    if (!/^NCT\d{8}$/.test(id)) { $('status').textContent = 'A study number is NCT followed by eight digits.'; return; }
    $('status').textContent = 'Loading from ClinicalTrials.gov';
    try {
      const r = await fetch(`https://clinicaltrials.gov/api/v2/studies/${id}?fields=BriefTitle,BriefSummary`);
      if (r.status === 404) { $('status').textContent = `ClinicalTrials.gov has no study ${id}.`; return; }
      if (!r.ok) throw new Error(r.status);
      const p = (await r.json()).protocolSection; $('text').value = p.descriptionModule?.briefSummary || ''; $('status').textContent = p.identificationModule.briefTitle; score();
    } catch (x) { $('status').textContent = 'ClinicalTrials.gov could not be reached. The examples still work.'; }
  });
  $('example').value = T.examples.length - 2; pick(T.examples.length - 2);
  $('foot').textContent = `Studies listed as recruiting in New York, NY on ${T.fetched}, from ClinicalTrials.gov. Grades use the Flesch-Kincaid formula, which counts sentence and word length. It cannot tell whether a passage is clear or correct. Suggested words need a medical review before anyone publishes them.`;
})();
