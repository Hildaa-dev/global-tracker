import { workspace } from '../core/runtime.js';
import { n } from '../shared/values.js';

function total(w, cat, key) {
  return w.tasks.filter((t) => !cat || t.category === cat).reduce((s, t) => s + n(t[key]), 0);
}

function latestScore(s) {
  const search = Object.keys(workspace.state.weeks)
    .filter((k) => k <= workspace.week)
    .sort()
    .reverse();
  for (const k of search) {
    const score = workspace.state.weeks[k].scores[s];
    if (score !== '' && score != null && Number.isFinite(+score))
      return {
        val: +score,
        week: k,
      };
  }
  return null;
}

export { latestScore, total };
