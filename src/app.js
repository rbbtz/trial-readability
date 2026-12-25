(() => {
  const { measure, sentences, words, jargon, swap, marked, minutes } = window.Read,
    T = window.TRIALS,
    $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const n = (x) => x.toLocaleString('en-US'),
    sorted = (a) => [...a].sort((x, y) => x - y),
    mid = (a, q = 0.5) => sorted(a)[Math.floor(a.length * q)];
  // Three colors: up to grade 8, high school, and college or beyond. Dark text goes on the two light ones.
  const LEVELS = [
    [8, '#ffffff'],
    [12, '#f5ecc2'],
    [99, '#253122'],
  ];
  const color = (g) => LEVELS.find(([max]) => Math.floor(g) <= max)[1];
  let target = 9,
    sponsor = '',
    type = '',
    bin = null,
    original = { text: '', title: '', id: '' },
    talking = false;
  const all = T.scored,
    passes = (t) => (!sponsor || t[4] === sponsor) && (!type || t[3] === type);

  function chart() {
    const list = all.filter(passes),
      bins = Array.from({ length: 31 }, (_, g) => list.filter((t) => Math.min(30, Math.floor(t[1])) === g)),
      top = Math.max(...bins.map((b) => b.length), 1),
      easy = list.filter((t) => t[1] < target).length;
    $('headline').textContent =
      `${n(easy)} of ${n(list.length)} ${sponsor || type ? '' : 'New York '}trial summaries read at or below ${target === 9 ? 'an eighth-grade' : 'a sixth-grade'} level`;
    $('lede').textContent = list.length
      ? `Each summary is a study's public introduction. The typical one ${sponsor || type ? 'here ' : ''}scores at grade ${Math.round(mid(list.map((t) => t[1])))}. Grade 16 is the end of college.`
      : 'No studies match.';
    $('chart').replaceChildren(
      ...bins.map((b, g) => {
        const k = el('button'),
          name = g === 30 ? '30+' : g;
        k.type = 'button';
        k.disabled = !b.length;
        k.style.setProperty('--c', color(g));
        if (Math.floor(g) <= 12) k.style.setProperty('--on', '#253122');
        k.style.setProperty('--h', `${(b.length / top) * (innerWidth < 860 ? 190 : 262)}px`);
        k.setAttribute('aria-pressed', String(bin === g));
        k.append(
          el('small', b.length || ''),
          el('span', b.length === 1 ? ' study at grade ' : ' studies at grade ', 'sr'),
          el('b', name),
          el('i'),
        );
        k.onclick = () => {
          bin = bin === g ? null : g;
          chart();
          $('chart').children[g].focus({ preventScroll: true });
        };
        return k;
      }),
    );
    const p = $('picked');
    p.replaceChildren();
    if (bin === null)
      p.append(
        el(
          'p',
          'White stacks read at grade 8 or lower. Pale yellow is high school. Dark green is college and beyond. Open a stack to see its studies, then send one to the bench.',
        ),
      );
    else {
      const b = bins[bin],
        line = el('p');
      line.append(
        el('b', `Grade ${bin === 30 ? '30 and up' : bin}`),
        `: ${n(b.length)} ${b.length === 1 ? 'study' : 'studies'}.${b.length > 10 ? ' Here are ten.' : ''}`,
      );
      const row = el('div');
      b.slice(0, 10).forEach((t) => {
        const k = el('button', t[0]);
        k.type = 'button';
        k.style.setProperty('--c', color(t[1]));
        k.title = `Grade ${t[1]}, ${t[2]} words`;
        k.onclick = () => {
          $('nct').value = t[0];
          fetchStudy(t[0]);
        };
        row.append(k);
      });
      p.append(line, row);
    }
  }
  function who() {
    const G = [
      ['INDUSTRY', 'Drug and device companies'],
      ['OTHER', 'Hospitals, universities and others'],
      ['NIH', 'NIH'],
      ['NETWORK', 'Research networks'],
    ];
    $('who').replaceChildren(
      ...G.map(([k, name]) => {
        const g = all.filter((t) => t[4] === k).map((t) => t[1]);
        return [name, g.length, mid(g, 0.1), mid(g), mid(g, 0.9)];
      })
        .sort((a, b) => a[3] - b[3])
        .map(([name, count, a, m, b]) => {
          const X = (v) => (Math.min(30, v) / 30) * 100,
            row = el('div', null, 'span'),
            l = el('span', name),
            t = el('div'),
            i = el('i'),
            u = el('u'),
            e = el('em', `Grade ${m.toFixed(1)}`);
          l.append(el('small', `${n(count)} studies`));
          i.style.left = `${X(a)}%`;
          i.style.width = `${X(b) - X(a)}%`;
          i.style.setProperty('--a', color(a));
          i.style.setProperty('--b', color(b));
          u.style.left = e.style.left = `${X(m)}%`;
          t.title = `Easiest tenth: grade ${a} or lower. Hardest tenth: grade ${b} or higher.`;
          t.append(i, u, e);
          row.append(l, t);
          return row;
        }),
    );
  }
  const scoreText = (p, m, extra) => {
    p.replaceChildren(`Grade ${m.grade}`, el('small', extra));
  };
  const time = (w) => {
    const s = Math.round(minutes(w) * 60);
    return s < 60 ? `${s} seconds aloud` : `${Math.round(s / 6) / 10} minutes aloud`;
  };
  const detail = (m) =>
    `${m.words} words, ${m.sentences} ${m.sentences === 1 ? 'sentence' : 'sentences'}, about ${time(m.words)}`;
  function before() {
    const m = measure(original.text),
      c = $('before');
    c.style.setProperty('--c', color(m.grade));
    scoreText(c.querySelector('.score'), m, detail(m));
    c.querySelector('.text').replaceChildren(
      ...marked(original.text).map((p) => {
        if (p.grade === undefined) return document.createTextNode(p.text);
        const k = el('mark', p.text);
        k.style.setProperty('--c', color(p.grade));
        k.title = `Grade ${p.grade}, ${p.words} words`;
        return k;
      }),
    );
  }
  function after() {
    const text = $('text').value,
      m = measure(text),
      o = measure(original.text),
      c = $('after');
    if (!m.words) {
      c.querySelector('.score').textContent = 'Empty';
      $('verdict').textContent = 'Write something on this card to score it.';
      $('hard').replaceChildren();
      $('plain').replaceChildren();
      return;
    }
    c.style.setProperty('--c', color(m.grade));
    scoreText(c.querySelector('.score'), m, detail(m));
    const harder = all.filter((t) => t[1] > m.grade).length,
      d = Math.round((o.grade - m.grade) * 10) / 10,
      same = text === original.text;
    $('verdict').textContent =
      `${same ? '' : d > 0 ? `Your version is ${d} grades easier. ` : d < 0 ? `Your version is ${-d} grades harder. ` : 'Same grade as the original. '}${m.grade < target ? `It meets the grade ${target - 1} goal.` : `It is ${Math.round((m.grade - target) * 10) / 10 || 0.1} grades above the grade ${target - 1} goal.`} That is easier than ${Math.round((harder / all.length) * 100)}% of New York studies.`;
    const list = sentences(text)
      .map((s) => ({ s, g: measure(s).grade, w: words(s).length }))
      .filter((x) => x.g >= target && x.w >= 5)
      .sort((a, b) => b.g - a.g)
      .slice(0, 4);
    $('hard').replaceChildren(
      ...(list.length
        ? list.map((x) => {
            const li = el('li', x.s);
            li.style.setProperty('--c', color(x.g));
            li.append(el('small', `Grade ${x.g}, ${x.w} words${x.w > 25 ? '. Try splitting it.' : ''}`));
            return li;
          })
        : [el('li', `None above grade ${target - 1}.`)]),
    );
    const j = jargon(text);
    $('plain').replaceChildren(
      ...(j.length
        ? j.map((x) => {
            const b = el('button');
            b.type = 'button';
            b.append(el('b', x.term), ` to "${x.plain}"`);
            b.onclick = () => {
              $('text').value = swap($('text').value, x.term, x.plain);
              after();
              ($('plain').querySelector('button') || $('text')).focus();
            };
            return b;
          })
        : [el('p', 'None left from this list.')]),
    );
  }
  function use(study) {
    original = study;
    $('text').value = study.text;
    before();
    after();
  }
  async function fetchStudy(id) {
    $('status').textContent = 'Loading from ClinicalTrials.gov';
    try {
      const r = await fetch(`https://clinicaltrials.gov/api/v2/studies/${id}?fields=BriefTitle,BriefSummary`);
      if (r.status === 404) {
        $('status').textContent = `ClinicalTrials.gov has no study ${id}.`;
        return;
      }
      if (!r.ok) throw new Error(r.status);
      const p = (await r.json()).protocolSection;
      use({ id, title: p.identificationModule.briefTitle, text: p.descriptionModule?.briefSummary || '' });
      $('status').textContent = p.identificationModule.briefTitle;
      $('find').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_x) {
      $('status').textContent = 'ClinicalTrials.gov could not be reached. The examples still work.';
    }
  }
  $('find').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('nct').value.trim().toUpperCase();
    if (!/^NCT\d{8}$/.test(id)) {
      $('status').textContent = 'A study number is NCT followed by eight digits.';
      return;
    }
    fetchStudy(id);
  });
  T.examples.forEach((e, i) => {
    const o = el('option', `Grade ${e.grade}: ${e.title}`);
    o.value = i;
    $('example').append(o);
  });
  const pick = (i) => {
    const e = T.examples[i];
    use({ ...e });
    $('status').textContent = e.title;
  };
  $('example').onchange = (e) => pick(e.target.value);
  $('text').oninput = after;
  $('restore').onclick = () => use(original);
  $('sponsor').onchange = (e) => {
    sponsor = e.target.value;
    bin = null;
    chart();
  };
  $('type').onchange = (e) => {
    type = e.target.value;
    bin = null;
    chart();
  };
  $('target').onchange = (e) => {
    target = Number(e.target.value);
    chart();
    after();
  };
  const say = (t) => {
    $('done').textContent = t;
    setTimeout(() => {
      $('done').textContent = '';
    }, 3000);
  };
  $('copy').onclick = async () => {
    const a = measure(original.text),
      b = measure($('text').value);
    try {
      await navigator.clipboard.writeText(
        `${original.id ? `${original.id}: ` : ''}${original.title}\nReading grade: ${a.grade} as published, ${b.grade} rewritten\n\n${$('text').value}`,
      );
      say('Copied');
    } catch (_e) {
      $('text').select();
      say('Your browser blocked copying. The text is selected.');
    }
  };
  if (!('speechSynthesis' in window)) $('speak').hidden = true;
  $('speak').onclick = () => {
    if (talking) {
      speechSynthesis.cancel();
      return;
    }
    const u = new SpeechSynthesisUtterance($('text').value);
    u.rate = 0.95;
    u.onend = u.onerror = () => {
      talking = false;
      $('speak').textContent = 'Read it aloud';
    };
    talking = true;
    $('speak').textContent = 'Stop reading';
    speechSynthesis.speak(u);
  };
  chart();
  who();
  const typical = T.examples.length - 1;
  $('example').value = typical;
  pick(typical);
  $('foot').textContent =
    `Studies listed as recruiting in New York, NY on ${new Date(`${T.fetched}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}, from ClinicalTrials.gov. ${n(T.total - all.length)} summaries under 30 words were left out because short text scores unreliably. Grades use the Flesch-Kincaid formula, which counts sentence and word length. It cannot tell whether a passage is clear or correct. Suggested words need a medical review before anyone publishes them.`;
})();
