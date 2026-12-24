import test from 'node:test';
import assert from 'node:assert/strict';
import { recordQuizAnswer } from '../src/models/vocabulary/quiz.js';
import { checkSentence } from '../src/models/writing/feedback.js';
import { bandOverall } from '../src/models/plan/scores.js';
import { defaults, validState } from '../src/models/core/store.js';

test('A quiz is recorded exactly once and missed words stay available for retry', () => {
  const history = {};
  const today = '2027-02-01';
  const quiz = {
    items: [{ term: 'it’s' }, { term: 'whereas' }],
    results: [],
    turn: 0,
    i: 0,
    answer: 'it’s',
  };
  const answer = (text) => recordQuizAnswer(quiz, text, history, today);
  assert.equal(answer('  '), false);
  assert.equal(quiz.results.length, 0);
  assert.equal(answer(" IT'S. "), false);
  assert.equal(quiz.response.ok, true);
  assert.equal(answer('double click'), false);
  assert.equal(quiz.results.length, 1);
  assert.equal(history.quizzes, undefined);
  Object.assign(quiz, { i: 1, response: null, answer: 'whereas' });
  assert.equal(answer('where'), true);
  assert.equal(answer('whereas'), false);
  assert.deepEqual(history, {
    quizTurn: 1,
    quizzes: [{ date: today, count: 2, score: 1, missed: ['whereas'] }],
  });
});

test('Sentence hints respond to the corrected subject and verb', () => {
  const draft = { cue: 1, term: 'a steady decline', lines: ['Children is tired.', '', ''] };
  assert.match(checkSentence(draft, 0).join(' '), /children are/);
  draft.lines[0] = 'Children are tired.';
  assert.doesNotMatch(checkSentence(draft, 0).join(' '), /children are/);
});

test('Missing skills do not become zero in the overall score', () => {
  const scores = { Listening: 8.5, Reading: 8, Writing: 7.5, Speaking: '' };
  assert.equal(bandOverall({ scores }), null);
  scores.Speaking = 7;
  assert.equal(bandOverall({ scores }), 8);
});

test('Legacy data with extra fields remains valid, malformed workspaces are rejected', () => {
  const state = { ...defaults(), learning9: { words: [] }, additionalNote: 'Keep' };
  assert.ok(validState(state));
  assert.equal(validState({ ...state, roles: [] }), false);
  assert.equal(validState({ ...state, weeks: { broken: {} } }), false);
});
