import { workspace } from '../core/runtime.js';
import { today } from '../shared/date.js';

const sectionNames = [
  'Vocabulary Bank',
  'Review',
  'Peta kemampuan',
  'Dikte',
  'Kalimat harian',
  'Ruang IELTS',
  'Reading',
  'Listening video',
  'Speaking',
  'Writing',
  'Grammar',
  'Kuota AI',
];

const ensureLearningState = () =>
  (workspace.state.learning9 ??= {
    words: [],
    days: {},
    dict: [],
    drafts: {},
  });

const learningState = () => ensureLearningState(),
  savedWords = () => learningState().words,
  dueWords = () =>
    savedWords()
      .filter((w) => w.due && w.due <= today())
      .sort((a, b) => a.due.localeCompare(b.due));

export { dueWords, learningState, savedWords, sectionNames };
