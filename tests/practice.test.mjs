import test from 'node:test';
import assert from 'node:assert/strict';
import { workspace } from '../src/models/core/runtime.js';
import { defaults } from '../src/models/core/store.js';
import { roadmapState } from '../src/models/plan/roadmap.js';
import { completeAttempt, updateFeedback } from '../src/models/practice/attempts.js';
import { BANK } from '../src/models/practice/bank.js';
import { practiceState } from '../src/models/practice/resources.js';
import { draftFor } from '../src/models/practice/session.js';
import { monday } from '../src/models/shared/date.js';

test('Submitting writing once links the same feedback to the log, attempt and writing tracker', () => {
  workspace.state = defaults();
  const writing = BANK.find((set) => set.skill === 'Writing');
  const draft = draftFor(writing.id);
  draft.text = 'This is my initial draft.';
  draft.activeMs = 120000;
  const attempt = completeAttempt(writing);
  assert.equal(completeAttempt(writing), null);
  assert.equal(practiceState().attempts.length, 1);
  assert.equal(attempt.minutes, 2);
  assert.equal(practiceState().drafts[writing.id], undefined);
  const { logs } = workspace.state.weeks[monday()];
  assert.equal(logs.length, 1);
  assert.equal(logs[0].practiceId, attempt.id);
  const entry = roadmapState().writing[0];
  assert.equal(entry.id, attempt.writingId);
  assert.equal(entry.draft, draft.text);
  updateFeedback(attempt, writing, {
    source: 'Tutor',
    feedback: 'Revise articles',
    next: 'Rewrite',
    k0: '',
    k1: '6',
    k2: '6.5',
    k3: '7',
  });
  assert.equal(entry.task, '');
  assert.equal(entry.grammar, 7);
  assert.equal(entry.feedback, logs[0].feedback);
  assert.equal(entry.next, 'Rewrite');
  assert.equal(attempt.feedback, 'Revise articles');
});

test('Legacy wall-clock start time cannot charge study time while away', () => {
  workspace.state = defaults();
  practiceState().drafts.example = { start: 1, answers: { 0: 'word' } };
  const draft = draftFor('example');
  assert.equal(draft.activeMs, 0);
  assert.equal(draft.start, undefined);
  assert.equal(draft.answers[0], 'word');
});
