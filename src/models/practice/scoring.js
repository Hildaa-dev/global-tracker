const normalizeAnswer = (x) =>
  String(x ?? '')
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?]+$/, '')
    .replace(/\s+/g, ' ')
    .replace(/^£/, '');

const isCorrect = (q, a) =>
  q.answer.some((ans) => normalizeAnswer(ans) === normalizeAnswer(a) && normalizeAnswer(a) !== '');

function calcAttempt(s, a) {
  const details = s.questions.map((q, i) => ({
    i,
    topic: q.topic,
    answer: a.answers[i] ?? '',
    correct: isCorrect(q, a.answers[i]),
  }));
  return {
    details,
    correct: details.filter((x) => x.correct).length,
    total: details.length,
  };
}

function wordCount(s) {
  return String(s || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export { calcAttempt, isCorrect, normalizeAnswer, wordCount };
