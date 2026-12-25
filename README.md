# Trial Readability

**Can a patient read the summary of a clinical trial they might join?**

[Open the live page](https://rbbtz.github.io/trial-readability/)

[![Test](https://github.com/rbbtz/trial-readability/actions/workflows/test.yml/badge.svg)](https://github.com/rbbtz/trial-readability/actions/workflows/test.yml)

![Stacks of books in white, pale yellow and dark green, one stack for each school grade](docs/screenshot.png)

The studies are real and come from ClinicalTrials.gov. The grades are calculated by this project.

## What I found

On December 23, 2026, 2,848 studies were recruiting in New York City. I scored the 2,455 with a summary of at least 30 words.

| Measure | Result |
|---|---|
| Typical grade level | 17.4, past the end of college |
| Summaries at or below an eighth-grade level | 38 of 2,455 |
| Summaries at a high school level or easier | 415 of 2,455 |
| Typical grade, industry sponsors | 18.6 |
| Typical grade, NIH sponsors | 15.5 |
| Two cards, side by side | Shows the published summary against the rewrite, with a score on each |
| One click to swap a word | Replaces jargon in place and rescores at once |
| Filter by who runs the study | Drug companies, NIH and hospitals write differently |
| Open a grade to see its studies | Goes from the pattern to a real example |
| Read it aloud | Hearing a sentence shows whether it can be followed |

The NIH recommends an eighth-grade level for patient materials, and the American Medical Association recommends sixth grade, [according to this review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8205335).

## Who it is for

**Primary user:** the study coordinator who writes or edits the summary.

**Job to be done:** show me which sentences are hardest, so I can fix those first.

**Secondary user:** a patient advocate who wants evidence that this is common.

## What it does

| Feature | Why it is there |
|---|---|
| Chart of every study | Shows that hard summaries are the norm |
| Score as you type | Editing goes faster with an immediate answer |
| Hardest sentences first | A grade alone does not say what to change |
| Plainer words | Gives a starting point for common medical terms |
| Load by study number | Lets a coordinator check their own study |

## How I checked the scores

The Flesch-Kincaid formula needs a syllable count, and my counter works by spelling rules. I compared it with the CMU Pronouncing Dictionary. They agreed on 96.2% of words. Using the dictionary moved the typical grade from 17.4 to 17.5, and the count of eighth-grade summaries from 38 to 37.

## How the design works

The chart follows Isotype, the picture statistics that Otto Neurath and Gerd Arntz developed in Vienna. Each bar is a pile of books. White is grade 8 or lower, pale yellow is high school and dark green is college and beyond. The stack, the card and each sentence use the same three colors. The typeface is Lexend, which was designed to be easier to read.

The colors come from one set in _A Dictionary of Color Combinations_, which Sanzo Wada began in the 1930s. Every project of mine uses the same set.

## Limits

- The formula measures sentence and word length. It cannot tell whether a passage is clear or correct.
- Drug and disease names raise the grade even when they are necessary.
- Suggested words need a medical review before anyone publishes them.
- Not tested with users yet. I would measure whether edited summaries bring more qualified calls to a study.

## Refresh the data

`node scripts/get_trials.js` downloads the current studies and scores them again.

## Run it

Open `index.html` in a browser. There is nothing to install.

```
git clone https://github.com/rbbtz/trial-readability
cd trial-readability
npm test
```

## Quality checks

GitHub Actions runs these on every change:

| Check | Tool |
|---|---|
| Code style and common mistakes | [Biome](https://biomejs.dev) |
| Calculations | Node's built-in test runner |
| Every page in a real browser, at desktop and phone size | [Playwright](https://playwright.dev) |
| Accessibility rules, WCAG 2.1 AA | [axe](https://github.com/dequelabs/axe-core) |

```
npm install
npm run lint
npm test
npm run e2e
```

## About

I'm [Rob Betz](https://github.com/rbbtz), a product manager in Brooklyn. I have worked at a health education company.

MIT license.
