import { workspace } from '../core/runtime.js';
import { newWeek } from '../core/store.js';
import { initRoadWeek } from '../plan/roadmap.js';
import { BANK } from './bank.js';
import { advice, practiceState } from './resources.js';
import { wordCount } from './scoring.js';
import { monday } from '../shared/date.js';
import { uid } from '../shared/values.js';

const setsById = new Map(BANK.map((set) => [set.id, set]));
const getSet = (id) => setsById.get(id);

const practiceAttempts = () =>
  practiceState().attempts.filter((a) => a && typeof a === 'object' && typeof a.set === 'string');

const getAttempt = (id) => practiceAttempts().find((a) => a.id === id);

function draftFor(id) {
  let d = practiceState().drafts[id];
  if (!d) {
    d = {
      answers: {},
      text: '',
      checks: [],
      activeMs: 0,
      plays: 0,
    };
    practiceState().drafts[id] = d;
  }
  if (!Number.isFinite(d.activeMs) || d.activeMs < 0) {
    d.activeMs = 0;
    d.timerMigrated = true;
    delete d.start;
  }
  return d;
}

function recentAttempts() {
  const map = new Map();
  practiceAttempts()
    .slice()
    .sort((a, b) => b.time - a.time)
    .forEach((a) => {
      if (!map.has(a.set)) map.set(a.set, a);
    });
  return [...map.values()];
}

function weakSkills() {
  const m = {};
  recentAttempts()
    .filter((a) => a.total > 0)
    .forEach((a) => {
      const s = getSet(a.set);
      if (!s) return;
      const k = s.skill;
      m[k] ??= {
        skill: k,
        correct: 0,
        total: 0,
      };
      m[k].correct += a.correct;
      m[k].total += a.total;
    });
  return Object.values(m)
    .map((x) => ({
      ...x,
      ratio: x.correct / x.total,
    }))
    .sort((a, b) => a.ratio - b.ratio);
}

function topicsFrom(a) {
  const m = {};
  (a.details || []).forEach((q) => {
    m[q.topic] ??= {
      topic: q.topic,
      correct: 0,
      total: 0,
    };
    m[q.topic].total++;
    m[q.topic].correct += q.correct ? 1 : 0;
  });
  return Object.values(m).sort((a, b) => a.correct / a.total - b.correct / b.total);
}

function latestSet(id) {
  return practiceAttempts()
    .filter((a) => a.set === id)
    .sort((a, b) => b.time - a.time)[0];
}

function latestRubric(skill) {
  return practiceAttempts()
    .filter(
      (a) =>
        getSet(a.set)?.skill === skill && a.rubric && Object.values(a.rubric).some((x) => x !== ''),
    )
    .sort((a, b) => b.time - a.time)[0];
}

function recordWeeklyPractice(a, s) {
  const actualWeek = monday();
  if (!workspace.state.weeks[actualWeek]) {
    const prev = Object.keys(workspace.state.weeks)
      .filter((k) => k < actualWeek)
      .sort()
      .pop();
    workspace.state.weeks[actualWeek] = initRoadWeek(
      newWeek(prev ? workspace.state.weeks[prev] : null),
      actualWeek,
      prev ? workspace.state.weeks[prev] : null,
    );
  }
  const type =
    s.skill === 'Writing' ? (s.kind === 'task1' ? 'Writing Task 1' : 'Writing Task 2') : s.skill;
  const weak = a.total
    ? topicsFrom(a)
        .filter((x) => x.correct < x.total)
        .slice(0, 3)
        .map((x) => x.topic + ' (' + x.correct + '/' + x.total + ')')
        .join(', ')
    : 'Menunggu penilaian rubrik';
  const log = {
    id: uid(),
    practiceId: a.id,
    date: a.date,
    type,
    title: s.title + ' · ' + s.level,
    minutes: a.minutes,
    score: '',
    result: a.total
      ? a.correct +
        '/' +
        a.total +
        ' benar (' +
        Math.round((a.correct / a.total) * 100) +
        '%), mini-test original; bukan band IELTS.'
      : 'Respons latihan tersimpan (' + wordCount(a.text) + ' kata).',
    feedback: weak,
    next: advice[s.skill],
  };
  workspace.state.weeks[actualWeek].logs.push(log);
}

function rubricKeys(s) {
  return s.skill === 'Writing'
    ? [
        'Task Achievement / Response',
        'Coherence & Cohesion',
        'Lexical Resource',
        'Grammatical Range & Accuracy',
      ]
    : ['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range & Accuracy', 'Pronunciation'];
}

export {
  draftFor,
  getAttempt,
  getSet,
  latestRubric,
  latestSet,
  practiceAttempts,
  recentAttempts,
  recordWeeklyPractice,
  rubricKeys,
  topicsFrom,
  weakSkills,
};
