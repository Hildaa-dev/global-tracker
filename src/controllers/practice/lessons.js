import { $ } from '../../views/shared/dom.js';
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
