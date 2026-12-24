import { studyUI } from '../core/runtime.js';
import { learningState, savedWords } from '../learning/store.js';
import { deck, normalizeTerm, starterWords } from './catalog.js';

const shuffle = (xs) => {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function prepareQuestion() {
  const q = studyUI.quiz,
    w = q.items[q.i],
    same = savedWords().filter((t) => normalizeTerm(t.term) === normalizeTerm(w.term)).length > 1;
  const distract = [
    ...new Set(
      [
        ...deck(),
        ...savedWords(),
        ...starterWords.map(([term, meaning]) => ({
          term,
          meaning,
        })),
      ]
        .filter(
          (x) =>
            normalizeTerm(x.term) !== normalizeTerm(w.term) &&
            normalizeTerm(x.meaning) !== normalizeTerm(w.meaning),
        )
        .map((x) => x.meaning),
    ),
  ];
  const i = (w.example || '').toLowerCase().indexOf(w.term.toLowerCase());
  const sentence =
    i >= 0 ? w.example.slice(0, i) + ' ____ ' + w.example.slice(i + w.term.length) : '';
  q.typed = q.fill || same || (q.i + q.turn) % 2 === 1;
  q.prompt = q.typed ? sentence || 'Apa frasa bahasa Inggrisnya?' : w.term;
  q.answer = q.typed ? w.term : w.meaning;
  q.options = shuffle([w.meaning, ...shuffle(distract).slice(0, 3)]);
  q.response = null;
}

function startQuiz(items, fill = false) {
  if (!items.length) return;
  const turn = learningState().quizTurn || 0;
  studyUI.quiz = {
    fill,
    items: shuffle(items).slice(0, 10),
    i: 0,
    results: [],
    turn,
  };
  prepareQuestion();
}

function normalizeQuizAnswer(text) {
  return normalizeTerm(text)
    .replaceAll('’', "'")
    .replace(/[.!?]+$/, '');
}

function recordQuizAnswer(quiz, user, history, day) {
  if (!quiz || quiz.response || !quiz.items[quiz.i] || !user.trim()) return false;
  const current = quiz.items[quiz.i];
  quiz.response = {
    ok: normalizeQuizAnswer(user) === normalizeQuizAnswer(quiz.answer),
    user,
    w: current,
  };
  quiz.results.push(quiz.response);
  if (quiz.results.length !== quiz.items.length) return false;
  const missed = quiz.results.filter((result) => !result.ok).map((result) => result.w.term);
  (history.quizzes ??= []).unshift({
    date: day,
    score: quiz.items.length - missed.length,
    count: quiz.items.length,
    missed,
  });
  history.quizTurn = quiz.turn + 1;
  return true;
}

export { normalizeQuizAnswer, prepareQuestion, recordQuizAnswer, shuffle, startQuiz };
