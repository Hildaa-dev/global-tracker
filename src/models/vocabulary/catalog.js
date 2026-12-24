import phrases from '../../data/studio/phrases.json' with { type: 'json' };
import entries from '../../data/vocabulary.json' with { type: 'json' };
import { studyUI } from '../core/runtime.js';
import { learningState, savedWords } from '../learning/store.js';

const starterWords = [
  ['access to', 'akses terhadap', 'Equal access to education can narrow the skills gap.'],
  ['tackle', 'menangani', 'Governments need to tackle digital exclusion.'],
  ['outweigh', 'lebih besar daripada', 'The benefits outweigh the risks.'],
  ['a steady decline', 'penurunan stabil', 'The chart shows a steady decline in sales.'],
  ['account for', 'menyumbang bagian dari total', 'Renewables account for a third of output.'],
  ['a sharp rise', 'kenaikan tajam', 'There was a sharp rise in enrolment.'],
  ['despite', 'meskipun', 'Despite higher fees, demand remained stable.'],
  ['whereas', 'sedangkan', 'Sales rose in June, whereas costs fell.'],
  [
    'in contrast to',
    'berbeda dengan',
    'In contrast to cities, villages have limited public transport.',
  ],
  ['be good at', 'mahir dalam', 'She is good at explaining complex ideas.'],
  ['rely on', 'bergantung pada', 'Rural schools often rely on public funding.'],
  ['contribute to', 'berkontribusi pada', 'Feedback can contribute to better learning outcomes.'],
  ['affordable', 'terjangkau', 'Affordable housing is scarce in large cities.'],
  [
    'evidence suggests',
    'bukti menunjukkan',
    'The evidence suggests that smaller classes can help.',
  ],
  ['retain', 'mempertahankan', 'Short quizzes help students retain information.'],
  [
    'address a concern',
    'menanggapi kekhawatiran',
    'Schools should address a concern raised by parents.',
  ],
  ['long-term impact', 'dampak jangka panjang', 'The long-term impact remains unclear.'],
  [
    'allocate resources',
    'mengalokasikan sumber daya',
    'Schools must allocate resources carefully.',
  ],
  [
    'granted that',
    'meski diakui bahwa',
    'Granted that travel is costly, the experience may still be worthwhile.',
  ],
  ['take into account', 'mempertimbangkan', 'The study takes age into account.'],
  ['a prerequisite for', 'prasyarat untuk', 'Literacy is a prerequisite for this course.'],
  ['postpone', 'menunda', 'We had to postpone the workshop until Friday.'],
  ['be eligible for', 'memenuhi syarat untuk', 'Applicants may be eligible for a grant.'],
  [
    'a refundable deposit',
    'uang jaminan yang dapat dikembalikan',
    'The library requires a refundable deposit.',
  ],
];

const normalizeTerm = (x) => x.trim().toLowerCase().replace(/\s+/g, ' ');

let sessionRef = null;

const library = [...entries, ...phrases].map(({ level: lv, category: cat, ...card }) => ({
  ...card,
  lv,
  cat,
  source: lv + ' · ' + cat + ' · ' + card.kind,
}));

const catalogPreferences = () =>
  (learningState().catalog92 ??= {
    lv: 'B1',
    cat: 'Percakapan',
    kind: '',
    mode: 'speak',
    cursor: {},
    spoken: {},
  });

const filterKey = () =>
  [catalogPreferences().lv, catalogPreferences().cat, catalogPreferences().kind].join('|');

function filterCatalog() {
  const { lv, cat, kind } = catalogPreferences();
  const query = studyUI.searchQuery;
  return library.filter((card) => {
    if (lv && lv !== card.lv) return false;
    if (cat && cat !== card.cat) return false;
    if (kind && kind !== card.kind) return false;
    return (
      !query || normalizeTerm([card.term, card.meaning, card.example].join(' ')).includes(query)
    );
  });
}

function deck() {
  if (sessionRef !== learningState()) {
    sessionRef = learningState();
    studyUI.currentCardId = '';
    studyUI.showAnswer = false;
    studyUI.quiz = null;
    studyUI.searchQuery = '';
    studyUI.personalDeck = false;
  }
  return studyUI.personalDeck ? savedWords() : filterCatalog();
}

function activeCard(cards) {
  const card =
    cards.find((x) => x.id === studyUI.currentCardId) ||
    (!studyUI.personalDeck &&
      !studyUI.searchQuery &&
      cards.find((x) => x.id === catalogPreferences().cursor[filterKey()])) ||
    cards[0];
  studyUI.currentCardId = card?.id || '';
  return card;
}

export {
  activeCard,
  catalogPreferences,
  deck,
  filterCatalog,
  filterKey,
  library,
  normalizeTerm,
  starterWords,
};
