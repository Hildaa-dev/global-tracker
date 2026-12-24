import { screen, studio, mark } from './state.js';
import { library, normalizeTerm } from '../vocabulary/catalog.js';
import { saveToCollection } from '../vocabulary/cards.js';

export const groups = ['Idiom', 'Kolokasi', 'IELTS', 'Semua'];
export function remaining(group = screen.group || 'Idiom') {
  const { words } = studio();
  return library.filter(
    (x) => !words[x.id] && (group === 'Semua' || x.kind === group || x.cat === group),
  );
}
export function newBatch() {
  screen.batch = remaining().slice(0, 5);
  screen.wordAt = 0;
  screen.result = null;
  screen.wordAI = '';
}
export function checkWord(value) {
  const card = screen.batch[screen.wordAt];
  const correct = normalizeTerm(value) === normalizeTerm(card.term);
  if (correct) studio().words[card.id] = true;
  else saveToCollection(card);
  screen.result = { correct, value };
  mark(0, correct ? 100 : 0, card.term);
}
