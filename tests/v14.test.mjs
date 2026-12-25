import test from 'node:test';
import assert from 'node:assert/strict';
import { workspace } from '../src/models/core/runtime.js';
import {
  targets,
  overall,
  mockWeeks,
  scheduledWeek,
  nextMock,
  parseBand,
  analyzeMock,
  latestMock,
} from '../src/models/plan/band-targets.js';
import {
  parseVideoId,
  embedURL,
  parseRange,
  importCues,
  selectCue,
  updateNote,
  gradeClip,
  clipNote,
  completeClip,
  youtubeState,
  catalog,
} from '../src/models/studio/youtube.js';
test('Biweekly schedule, score input distinction, target gap and complete-only history', () => {
  assert.equal(mockWeeks.length, 21);
  assert.equal(mockWeeks[0], '2027-01-04');
  assert.equal(mockWeeks.at(-1), '2027-10-11');
  assert.ok(scheduledWeek('2027-01-18'));
  assert.equal(nextMock('2026-12-25').date, '2027-01-10');
  assert.equal(nextMock('2027-01-11').date, '2027-01-24');
  assert.equal(nextMock('2027-01-11').overdue, 1);
  assert.equal(parseBand('30/40'), null);
  assert.equal(parseBand('6.5 / tutor'), 6.5);
  assert.equal(parseBand('9.5'), null);
  assert.equal(parseBand(''), null);
  assert.equal(overall([8.5, 8.5, 7.5, 7.5]), 8);
  assert.equal(overall([6.5, 6.5, 6, 6]), 6.5);
  assert.equal(overall([7, 6, 7, null]), null);
  assert.equal(targets.length, 10);
  const record = { date: '2027-06-01', status: 'Selesai', l: '5.5', r: '7.5', w: '6.5', s: '7' };
  const result = analyzeMock(record);
  assert.equal(result.weak[0].name, 'Listening');
  assert.equal(result.overall, 6.5);
  assert.equal(
    latestMock({ a: record, b: { ...record, date: '2027-06-14', l: '30/40' } }, '2027-06'),
    record,
  );
});
test('YouTube native embed validates URLs, imports a supplied cue, computes dictation without guessing', () => {
  workspace.state = {};
  assert.ok(catalog.length >= 9);
  assert.equal(parseVideoId('https://youtu.be/P2jvBE6DiHo?t=12'), 'P2jvBE6DiHo');
  assert.equal(parseVideoId('https://evil.test/watch?v=P2jvBE6DiHo'), null);
  assert.equal(parseVideoId('http://youtube.com/watch?v=P2jvBE6DiHo'), null);
  assert.equal(parseRange('1:30', '1:20'), null);
  assert.match(
    embedURL(catalog[0].id, { start: 10, end: 20 }),
    /youtube-nocookie\.com\/embed\/.+start=10&end=20/,
  );
  youtubeState().selected = catalog[0].id;
  youtubeState().ranges[catalog[0].id] = { start: 0, end: null };
  updateNote('answer', 'I teach English');
  assert.equal(gradeClip(), false);
  assert.ok(importCues('1\n00:00:10,100 --> 00:00:13,900\nI teach Python.'));
  assert.ok(selectCue(0));
  assert.equal(youtubeState().ranges[catalog[0].id].start, 10);
  assert.equal(youtubeState().ranges[catalog[0].id].end, 14);
  updateNote('answer', 'I teach Python');
  assert.ok(gradeClip());
  assert.equal(clipNote().result.score, 100);
  assert.ok(completeClip());
  assert.equal(completeClip(), false);
});
