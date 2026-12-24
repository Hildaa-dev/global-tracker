import { sample } from './sample.js';
import original from '../../data/practice/reading.json' with { type: 'json' };
import { studio, screen } from './state.js';
import { isCorrect } from '../practice/scoring.js';
// Some early packs stored the explanation in the topic field, which would reveal the answer.
export const passages = [sample, ...original].map((p) => ({
  ...p,
  questions: p.questions.map((q) =>
    q.explain
      ? q
      : {
          ...q,
          topic: 'True / False / Not Given',
          explain:
            'Teks tidak menyebut detail ini. Cari bukti yang menyatakan atau menyangkal pernyataan. Jika keduanya tidak ada, pilih Not Given.',
        },
  ),
}));
export const passage = () => passages[screen.reading];
export const reader = () =>
  (studio().reading[passage().id] ??= { i: 0, answers: {}, evidence: [] });
export const gradeReading = isCorrect;
