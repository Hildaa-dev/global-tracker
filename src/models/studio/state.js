import { latestScoredMock, analyzeMock } from '../plan/band-targets.js';
import { workspace, studyUI } from '../core/runtime.js';
import { today, shift } from '../shared/date.js';

export const screen = {
  grammar: '',
  filter: '',
  level: '',
  write: 0,
  stage: 0,
  step: 0,
  hints: 0,
  show: false,
  conversation: 0,
  help: 0,
  mode: 'Medium',
  part: 0,
  speed: 1,
  reading: 0,
  quote: '',
};
export function studio() {
  const store = (workspace.state.studio11 ??= {});
  for (const key of ['lessons', 'writing', 'video', 'words', 'days', 'reading', 'spoken'])
    store[key] ??= {};
  store.logs ??= [];
  store.history ??= [];
  return store;
}
export function current(day = today()) {
  return (studio().days[day] ??= {});
}
export function mark(skill, score, detail = '') {
  const store = studio();
  current()[skill] = (current()[skill] || 0) + 1;
  store.logs.unshift({ date: today(), skill, score, detail });
  store.logs.length = Math.min(500, store.logs.length);
}
export function latest(skill) {
  return studio().logs.find((row) => row.skill === skill);
}
export function scheduled() {
  return Object.entries(studio().lessons)
    .filter(([, r]) => r.due && r.due <= today())
    .sort((a, b) => a[1].due.localeCompare(b[1].due));
}
export function planDay() {
  const offset = Math.floor(Date.parse(today()) / 86400000);
  const weak = [6, 0, 9, 8]
    .map(latest)
    .filter((x) => x && x.score != null && x.score < 70 && x.date >= shift(today(), -6))
    .sort((a, b) => a.score - b.score)[0];
  const lastMock = latestScoredMock(workspace.state.practice?.weeklyMocks);
  const priority = lastMock && analyzeMock(lastMock).weak.find((x) => x.name !== 'Listening');
  const skill = priority ? { Reading: 6, Writing: 9, Speaking: 8 }[priority.name] : null;
  const next = skill ?? weak?.skill ?? [9, 8, 9, 6, 9, 0, 6][offset % 7];
  return (current().plan ??= [10, 7, next]);
}
export function choosePage(id) {
  studyUI.activePane = Number(id);
  screen.quote = '';
  screen.help = 0;
}
