import { shift } from '../shared/date.js';

const reviewIntervals = [0, 1, 3, 7, 14, 30];

function nextReviewDate(start, step, day) {
  if (step >= reviewIntervals.length) return null;
  const planned = shift(start, reviewIntervals[step]);
  const earliest = shift(day, 1);
  return planned > earliest ? planned : earliest;
}

function advanceReview(card, remembered, day) {
  const start = card.step && remembered ? card.start : day;
  const step = remembered ? (card.step ?? 0) + 1 : 1;
  return { start, step, due: nextReviewDate(start, step, day) };
}

export { advanceReview, nextReviewDate, reviewIntervals };
