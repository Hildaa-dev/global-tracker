import ipa from '../../data/studio/shadow-ipa.json' with { type: 'json' };
export { ipa };
import clips from '../../data/studio/shadow.json' with { type: 'json' };
import course from '../../data/studio/course.json' with { type: 'json' };
import { compareTranscript, tokenize } from '../listening/compare.js';
import { studio, mark } from './state.js';

export const lab = () =>
  (studio().lab ??= {
    mode: 'dict',
    level: 'B1',
    video: 0,
    index: 0,
    speed: 1,
    auto: true,
    show: true,
    translate: true,
    ipa: true,
    degree: 'Normal',
    entries: {},
  });
const mapped = clips.map((c) => ({ ...course.find((v) => v.id === c.id), ...c }));
export const lessons = () => mapped.filter((c) => c.level === lab().level);
export const lesson = () => lessons()[lab().video];
export const phrase = () => lesson().segments[lab().index];
export function entry(i = lab().index) {
  const s = lab();
  return (s.entries[[s.mode, lesson().id, i].join('/')] ??= { text: '', hints: [], done: false });
}
export function grade() {
  const { text, hints } = entry(),
    en = phrase()[2],
    words = tokenize(en);
  const { miss, extra, hits, n } = compareTranscript(en, text);
  const points = hits - hints.filter((i) => !miss.includes(i)).length;
  return {
    words,
    miss,
    extra,
    correct: !miss.length && !extra.length,
    score: Math.round((100 * points) / (n + extra.length)),
  };
}
export function finish() {
  const e = entry(),
    s = lab();
  if (e.done) return;
  const shadow = s.mode === 'shadow';
  if (!shadow && !grade().correct) return;
  e.done = true;
  mark(
    7,
    shadow ? null : grade().score,
    (shadow ? 'Shadowing' : 'Dikte') +
      ' · ' +
      s.level +
      ' · ' +
      lesson().title +
      ' #' +
      (s.index + 1),
  );
}
export function navigate(action, value) {
  const s = lab();
  switch (action) {
    case 'mode':
      s.mode = value;
      break;
    case 'level':
      s.level = value;
      s.video = s.index = 0;
      break;
    case 'lesson':
      s.video = Number(value);
      s.index = 0;
      break;
    case 'jump':
      s.index = Number(value);
      break;
    case 'next':
      if (s.index + 1 < lesson().segments.length) s.index++;
      else {
        s.index = 0;
        s.video = (s.video + 1) % lessons().length;
      }
      break;
  }
}
