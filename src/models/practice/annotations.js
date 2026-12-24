import { practiceUI } from '../core/runtime.js';

const cloudInk = true;

const inkKey = 'global-track-ink-v1';

const studioId = (s, p) => s.id + '-' + p;

function sheetPages(s) {
  const sections = [];
  if (s.passage) {
    for (let i = 0; i < s.passage.length; i += 2)
      sections.push({
        title:
          'Reading passage · ' +
          s.passage
            .slice(i, i + 2)
            .map((x) => x[0])
            .join('–'),
        lines: s.passage.slice(i, i + 2).flatMap(([a, b]) => [a + '. ' + b, '']),
      });
  }
  if (s.questions)
    for (let i = 0; i < s.questions.length; i += 4)
      sections.push({
        title: 'Questions ' + (i + 1) + '–' + Math.min(i + 4, s.questions.length),
        lines: s.questions
          .slice(i, i + 4)
          .flatMap((q, j) => [
            i + j + 1 + '. ' + q.prompt,
            ...(q.options || []).map((o, k) => String.fromCharCode(65 + k) + '. ' + o),
            q.options ? '' : 'Answer: _____________________',
            '',
          ]),
      });
  if (s.prompt) {
    sections.push({
      title: 'Writing prompt',
      lines: [
        s.prompt,
        '',
        ...(s.table
          ? [s.table.headers.join(' | '), ...s.table.rows.map((r) => r.join(' | '))]
          : []),
        '',
        'Plan / notes:',
      ],
    });
  }
  if (s.parts)
    for (const [title, p] of s.parts)
      sections.push({
        title,
        lines: [p, '', 'Notes:'],
      });
  sections.push({
    title: 'Scratchpad · catatan bebas',
    lines: ['Use this space for planning, vocabulary and corrections.'],
  });
  return sections;
}

function paperState(key) {
  if (!practiceUI.inkStore[key] || !Array.isArray(practiceUI.inkStore[key].strokes))
    practiceUI.inkStore[key] = {
      strokes: [],
      rev: 0,
    };
  return practiceUI.inkStore[key];
}

function readInkPage(key) {
  return fetch('/api/ink/' + encodeURIComponent(key), { cache: 'no-store' });
}

function writeInkPage(key, rev, strokes) {
  return fetch('/api/ink/' + encodeURIComponent(key), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rev, strokes }),
  });
}

export { cloudInk, inkKey, paperState, readInkPage, sheetPages, studioId, writeInkPage };
