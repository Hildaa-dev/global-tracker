import { modal } from '../core/forms.js';
import { studyUI } from '../../models/core/runtime.js';
import { learningState, savedWords } from '../../models/learning/store.js';
import { today } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import { normalizeTerm } from '../../models/vocabulary/catalog.js';
import { toast } from '../../views/shared/ui.js';
import { renderWordFields } from '../../views/vocabulary/collection.js';

function editWord(w, term = '', source = '') {
  modal(
    w ? 'Edit kosakata' : 'Simpan kata atau frasa',
    renderWordFields(w, term, source),
    (v) => {
      for (const k in v) v[k] = v[k].trim();
      if (!v.term || !v.meaning) {
        toast('Isi kata dan artinya.');
        return false;
      }
      if (
        savedWords().some(
          (x) =>
            x !== w &&
            normalizeTerm(x.term) === normalizeTerm(v.term) &&
            normalizeTerm(x.meaning) === normalizeTerm(v.meaning),
        )
      ) {
        toast('Kata dengan arti ini sudah ada.');
        return false;
      }
      if (!w) {
        w = {
          id: uid(),
          history: [],
        };
        savedWords().unshift(w);
      }
      if (w.term !== v.term || w.meaning !== v.meaning)
        Object.assign(w, {
          due: today(),
          step: 0,
          start: today(),
        });
      Object.assign(w, v);
      studyUI.collectionFilter = '';
      studyUI.revealedWordId = false;
      studyUI.currentCardId = w.id;
      studyUI.personalDeck = true;
      studyUI.showAnswer = false;
      studyUI.quiz = null;
    },
    {
      submit: 'Simpan kartu',
      del: w
        ? () => {
            studyUI.quiz = null;
            studyUI.currentCardId = '';
            studyUI.showAnswer = false;
            learningState().words = savedWords().filter((x) => x !== w);
          }
        : null,
    },
  );
}

export { editWord };
