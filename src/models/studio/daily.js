import parts from '../../data/studio/daily.json' with { type: 'json' };
import audio from '../../data/studio/daily-audio.json' with { type: 'json' };
import { studio, mark } from './state.js';
import { compareTranscript } from '../listening/compare.js';

export { parts };
export const daily = () =>
  (studio().daily ??= { selected: null, progress: {}, speed: 1, immediate: true, full: true });
export const screenDaily = { transcript: false, summary: false };
export const label = (i) => 'Test ' + (1 + Math.floor(i / 4)) + ' · Part ' + (1 + (i % 4));
export const part = () => parts[daily().selected];
export const progress = (id = daily().selected) =>
  (daily().progress[id] ??= { index: 0, seconds: 0, answers: {} });
export const answer = (i = progress().index) => (progress().answers[i] ??= { text: '' });
export const source = () => audio[daily().selected][progress().index];
export const stats = (id) => {
  const all = Object.values(progress(id).answers);
  return {
    done: all.filter((a) => a.done).length,
    skipped: all.filter((a) => a.skipped && !a.done).length,
  };
};
export function evaluation() {
  const text = part().lines[progress().index];
  const { hits, miss, extra, n } = compareTranscript(text, answer().text);
  return {
    words: text.split(/\s+/),
    miss,
    extra,
    correct: hits === n && !extra.length,
    score: Math.round((100 * hits) / (n + extra.length)),
  };
}
export function check() {
  const a = answer(),
    result = evaluation();
  a.checked = true;
  if (a.initial == null) a.initial = result.score;
  if (result.correct && !a.done) {
    a.done = true;
    a.skipped = false;
    mark(
      7,
      a.initial,
      'Dikte · ' + label(daily().selected) + ' #' + (progress().index + 1) + ' · skor pertama',
    );
  }
}
export function move(index) {
  screenDaily.transcript = false;
  screenDaily.summary = index >= part().lines.length;
  if (!screenDaily.summary) progress().index = Math.max(0, index);
}
