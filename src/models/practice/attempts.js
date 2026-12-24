import { workspace } from '../core/runtime.js';
import { roadmapState } from '../plan/roadmap.js';
import { shift, today } from '../shared/date.js';
import { uid } from '../shared/values.js';
import { advice, practiceState } from './resources.js';
import { calcAttempt } from './scoring.js';
import { recordWeeklyPractice, rubricKeys } from './session.js';
import { elapsed } from './timer.js';

function createWritingEntry(assignment, attempt) {
  const entry = {
    id: uid(),
    date: attempt.date,
    title: assignment.title,
    type: assignment.kind === 'task1' ? 'Task 1 Academic' : 'Task 2',
    draft: attempt.text,
    feedback: '',
    revision: '',
    next: '',
    status: 'Menunggu feedback',
    practiceId: attempt.id,
  };
  roadmapState().writing.push(entry);
  return entry.id;
}

// Consume a draft once. The same attempt ID links practice, weekly logs and writing.
function completeAttempt(assignment) {
  const practice = practiceState();
  const draft = practice.drafts[assignment.id];
  if (!draft) return null;
  const score = assignment.questions
    ? calcAttempt(assignment, draft)
    : { details: [], correct: 0, total: 0 };
  const attempt = {
    id: uid(),
    set: assignment.id,
    time: Date.now(),
    date: today(),
    minutes: Math.round(elapsed(draft) / 60),
    answers: { ...draft.answers },
    text: draft.text,
    checks: draft.checks.slice(),
    plays: draft.plays,
    ...score,
  };
  if (assignment.skill === 'Writing') attempt.writingId = createWritingEntry(assignment, attempt);
  recordWeeklyPractice(attempt, assignment);
  practice.attempts.push(attempt);
  delete practice.drafts[assignment.id];
  return attempt;
}

function updateFeedback(attempt, assignment, input) {
  const keys = rubricKeys(assignment);
  const values = keys.map((_, index) => input['k' + index]);
  const grades = values.map((value) => (value === '' ? '' : Number(value)));
  attempt.source = input.source;
  attempt.feedback = input.feedback;
  attempt.next = input.next;
  attempt.rubric = Object.fromEntries(keys.map((key, index) => [key, grades[index]]));
  const note = (input.source ? 'Sumber: ' + input.source + '\n' : '') + input.feedback;
  for (const week of Object.values(workspace.state.weeks)) {
    const log = week.logs.find((row) => row.practiceId === attempt.id);
    if (log) {
      log.feedback = note;
      log.next = input.next || advice[assignment.skill];
    }
  }
  if (!attempt.writingId) return;
  const entry = roadmapState().writing.find((row) => row.id === attempt.writingId);
  if (!entry) return;
  const [task, coherence, lexical, grammar] = grades;
  Object.assign(entry, {
    task,
    coherence,
    lexical,
    grammar,
    feedback: note,
    next: input.next,
    status: 'Feedback diterima',
  });
}

function recordGrammarError(topic, input) {
  const date = today();
  roadmapState().errors.push({
    id: uid(),
    date,
    category: topic,
    original: input.original,
    corrected: input.corrected,
    rule: input.rule,
    example: input.example,
    review: shift(date, 3),
    status: 'Perlu latihan',
  });
}

export { completeAttempt, updateFeedback, recordGrammarError };
