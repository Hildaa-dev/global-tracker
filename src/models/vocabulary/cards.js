import { studyUI } from '../core/runtime.js';
import { advanceReview } from '../learning/schedule.js';
import { dueWords, savedWords } from '../learning/store.js';
import { today } from '../shared/date.js';
import { uid } from '../shared/values.js';
import { activeCard, catalogPreferences, filterKey, normalizeTerm } from './catalog.js';

// A term may have several meanings. A personal card also has its own review ID.
function findSavedCard(card) {
  const term = normalizeTerm(card.term);
  const meaning = normalizeTerm(card.meaning);
  return savedWords().find(
    (word) => normalizeTerm(word.term) === term && normalizeTerm(word.meaning) === meaning,
  );
}

function saveToCollection(card) {
  const existing = findSavedCard(card);
  if (existing) return existing;
  const day = today();
  const saved = { ...card, id: uid(), history: [], step: 0, start: day, due: day };
  savedWords().unshift(saved);
  return saved;
}

function selectCard(card) {
  studyUI.currentCardId = card?.id ?? '';
  studyUI.showAnswer = false;
  studyUI.revealedWordId = false;
  if (card && !studyUI.personalDeck && !studyUI.searchQuery) {
    catalogPreferences().cursor[filterKey()] = card.id;
  }
}

function moveCard(cards, offset) {
  if (!cards.length) return;
  const index = cards.indexOf(activeCard(cards));
  selectCard(cards[(index + offset + cards.length) % cards.length]);
}

function flipCard(card) {
  if (!card) return;
  studyUI.showAnswer = !studyUI.showAnswer;
  studyUI.revealedWordId = studyUI.showAnswer ? (findSavedCard(card)?.id ?? card.id) : false;
}

function rateSpeaking(card, fluent) {
  catalogPreferences().spoken[card.id] = { ok: fluent, date: today() };
  if (!fluent) saveToCollection(card);
}

function reviewCard(word, remembered) {
  const day = today();
  if (!word?.due || word.due > day || studyUI.revealedWordId !== word.id) return false;
  word.history.push({ ok: remembered, date: day });
  studyUI.showAnswer = false;
  studyUI.currentCardId = dueWords().find((next) => next !== word)?.id ?? '';
  Object.assign(word, advanceReview(word, remembered, day));
  studyUI.revealedWordId = false;
  return true;
}

export {
  findSavedCard,
  flipCard,
  moveCard,
  rateSpeaking,
  reviewCard,
  saveToCollection,
  selectCard,
};
