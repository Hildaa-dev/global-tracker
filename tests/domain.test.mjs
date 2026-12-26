import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceReview } from '../src/models/learning/schedule.js';
import { compareTranscript } from '../src/models/listening/compare.js';
import { isCorrect, calcAttempt, wordCount } from '../src/models/practice/scoring.js';
import { BANK } from '../src/models/practice/bank.js';
import catalog from '../src/data/vocabulary.json' with { type: 'json' };
test('Catalog IDs remain stable and each card has a usable example', () => {
  const ids = new Set();
  for (const card of catalog) {
    assert.ok(card.id && !ids.has(card.id), card.id);
    ids.add(card.id);
    assert.ok(['B1', 'B2', 'C1', 'C2'].includes(card.level), card.id);
    assert.ok(
      ['Kata', 'Frasa'].includes(card.kind) && card.category && card.meaning && card.term,
      card.id,
    );
    assert.ok(card.example.toLowerCase().includes(card.term.toLowerCase()), card.id);
  }
  for (let i = 0; i < 800; i++) assert.ok(ids.has('lib' + i));
});
test('Practice IDs resolve once and old packs still contain 20 questions', () => {
  const ids = new Set(BANK.map((s) => s.id));
  assert.equal(ids.size, BANK.length);
  assert.ok(ids.size >= 336);
  for (const s of BANK.filter((s) => s.legacySource)) {
    assert.ok(ids.has(s.legacySource));
    assert.equal(s.questions.length, 20, s.id);
    assert.ok(
      s.questions.every((q) => q.prompt && q.answer.length),
      s.id,
    );
  }
});
test('Scoring accepts alternative spelling and keeps blanks incorrect', () => {
  const questions = [{ answer: ["it's", 'it is'] }, { answer: ['30'] }, { answer: ['a'] }];
  const result = calcAttempt({ questions }, { answers: { 0: ' IT’S. ', 1: '£30' } });
  assert.equal(result.correct, 2);
  assert.equal(result.total, 3);
  assert.equal(isCorrect(questions[0], '  it  is '), true);
  assert.equal(wordCount('one  two\nthree'), 3);
});
test('One missing word does not shift the rest of the dictation', () => {
  assert.deepEqual(compareTranscript("We're in the library.", 'We’re at the library!'), {
    hits: 3,
    n: 4,
    miss: [1],
    extra: ['at'],
  });
  assert.deepEqual(compareTranscript('very very good', 'very good').miss, [1]);
});
test('Review follows the original cycle, then closes', () => {
  let card = { step: 0 };
  for (const [from, to] of [
    [1, 2],
    [2, 4],
    [4, 8],
    [8, 15],
    [15, 31],
    [31, null],
  ]) {
    const date = (n) => '2027-01-' + String(n).padStart(2, '0');
    card = advanceReview(card, true, date(from));
    assert.equal(card.due, to ? date(to) : null);
  }
});
test('Overdue and forgotten cards never schedule another review today', () => {
  const card = { start: '2026-12-01', step: 2 };
  assert.equal(advanceReview(card, true, '2026-12-31').due, '2027-01-01');
  assert.deepEqual(advanceReview(card, false, '2026-12-31'), {
    start: '2026-12-31',
    step: 1,
    due: '2027-01-01',
  });
});
test('A repeated word fills the earliest valid position without moving later matches', () => {
  const line = 'in my hometown in England';
  assert.deepEqual(compareTranscript(line, 'in').miss, [1, 2, 3, 4]);
  assert.deepEqual(compareTranscript(line, 'in in').miss, [1, 2, 4]);
  assert.deepEqual(compareTranscript(line, 'my hometown in England').miss, [0]);
  assert.deepEqual(compareTranscript(line, line).miss, []);
});
