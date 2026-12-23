/*
 * Score the public summary of every study recruiting in New York, NY, from ClinicalTrials.gov.
 * Saves scores for all of them and the text of a few examples.
 *
 * Usage: node scripts/get_trials.js
 */
const fs = require('node:fs');
const path = require('node:path');
const { measure } = require('../src/read.js');

const LOCATION = 'SEARCH[Location](AREA[LocationCity]"New York" AND AREA[LocationStatus]RECRUITING)';
const FIELDS = 'NCTId,BriefTitle,BriefSummary,StudyType,Phase,LeadSponsorClass';

(async () => {
  const trials = [];
  let pageToken;
  do {
    const query = new URLSearchParams({ 'query.locn': LOCATION, 'filter.overallStatus': 'RECRUITING', pageSize: '1000', fields: FIELDS, ...(pageToken ? { pageToken } : {}) });
    const page = await (await fetch(`https://clinicaltrials.gov/api/v2/studies?${query}`)).json();
    for (const { protocolSection: p } of page.studies) {
      const text = (p.descriptionModule?.briefSummary || '').trim();
      trials.push({ id: p.identificationModule.nctId, title: p.identificationModule.briefTitle, type: p.designModule?.studyType, sponsor: p.sponsorCollaboratorsModule?.leadSponsor?.class, text, ...measure(text) });
    }
    pageToken = page.nextPageToken;
  } while (pageToken);

  // Very short summaries give unstable scores, so they are counted and left out.
  const scored = trials.filter((t) => t.words >= 30);
  const sorted = [...scored].sort((a, b) => a.grade - b.grade);
  const at = (share) => sorted[Math.floor(sorted.length * share)];
  const clear = sorted.filter((t) => t.words >= 60 && t.grade >= 5 && t.grade <= 8.4).slice(0, 6);
  const examples = [...clear, at(0.5), at(0.9)].map(({ id, title, text, grade }) => ({ id, title, text, grade }));
  const data = { fetched: new Date().toISOString().slice(0, 10), total: trials.length, scored: scored.map((t) => [t.id, t.grade, t.words, t.type, t.sponsor]), examples };
  fs.writeFileSync(path.join(__dirname, '../data/trials.js'), `/* Written by scripts/get_trials.js from ClinicalTrials.gov. */\n(function (root) {\n  const TRIALS = ${JSON.stringify(data)};\n  if (typeof module !== 'undefined' && module.exports) module.exports = TRIALS;\n  root.TRIALS = TRIALS;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(scored.map(({ text, grade }) => ({ text, grade }))));
  console.log(trials.length, 'studies,', scored.length, 'scored; median', at(0.5).grade, 'p10', at(0.1).grade, 'p90', at(0.9).grade);
  for (const max of [6, 8, 12]) console.log('at or below grade', max, scored.filter((t) => t.grade < max + 1).length);
  const by = {}; for (const t of scored) (by[t.sponsor] ||= []).push(t.grade);
  for (const [k, v] of Object.entries(by)) console.log(k, v.length, v.sort((a, b) => a - b)[Math.floor(v.length / 2)]);
  console.log(examples.map((e) => `${e.id} ${e.grade} ${e.title}`).join('\n'));
})();
