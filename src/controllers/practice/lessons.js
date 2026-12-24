import { choosePage, screen } from '../../models/studio/state.js';
import { go } from '../core/router.js';
import { $, dialog } from '../../views/shared/dom.js';
import { lessonKey } from '../../models/practice/lessons.js';
import { getSet } from '../../models/practice/session.js';
import { renderLessonModalBanner } from '../../views/practice/adaptive.js';
import { lessonBody } from '../../views/practice/lessons.js';
import { modal } from '../core/forms.js';

function openLesson(key, s, q) {
  const body = lessonBody(key, s, q);
  if (!body) return;
  modal(key, body, () => {}, {
    submit: 'Selesai',
  });
  const academy = {
    'Subject–verb agreement': 'agreement-complex',
    'Articles & nouns': 'articles',
    Prepositions: 'adjective-prep',
    'Tenses & agreement': 'present-simple',
    'Present perfect': 'perfect',
    'Past simple': 'past',
    'Present continuous': 'present-continuous',
    'Relative clauses': 'defining-relative',
    Conditionals: 'zero-first',
    'Sentence structure': 'structure',
    'Verb patterns': 'verb-ing',
    Modifiers: 'adverbs',
    'Passive voice': 'passive-forms',
    Parallelism: 'parallelism',
    Subordination: 'noun-clauses',
    Collocations: 'verb-prep',
    Modality: 'possibility',
    Inversion: 'inversion',
    Subjunctive: 'subjunctive',
    'Word forms': 'word-forms',
    Pronouns: 'pronouns',
    'Noun clauses': 'noun-clauses',
    Comparisons: 'comparative',
    'Gradable & non-gradable adjectives': 'gradability',
  };
  if (academy[key]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary';
    button.textContent = 'Buka materi lengkap + 15 soal';
    button.addEventListener('click', () => {
      dialog.close();
      screen.grammar = academy[key];
      choosePage(10);
      go('lab9');
    });
    $('#modalBody').prepend(button);
  }
  $('#submitModal').hidden = true;
  $('#cancelModal').textContent = 'Tutup';
}

function handleLessonActions(a, id) {
  if (a === 'gt6-lesson') {
    const [sid, i] = id.split('|'),
      s = getSet(sid),
      q = s?.questions?.[Number(i)];
    if (q) lessonModal(lessonKey(s, q), s, q);
    return true;
  }
  if (a === 'gt6-topic') {
    lessonModal(id);
    return true;
  }
  return false;
}

function lessonModal(k, s, q) {
  openLesson(k, s, q);
  if (s && q) $('#modalBody').insertAdjacentHTML('beforeend', renderLessonModalBanner(s, q));
}

export { handleLessonActions, lessonModal, openLesson };
