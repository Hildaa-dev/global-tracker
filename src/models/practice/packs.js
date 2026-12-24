import { practiceSelection, practiceUI } from '../core/runtime.js';
import { trainingTasks } from '../plan/training.js';
import { weeklyTaskPlan } from '../plan/week.js';
import { BANK, isVisibleSet, resolveSetId, setVersions } from './bank.js';
import { getSet, latestSet } from './session.js';

function filtered() {
  return BANK.filter(
    (s) =>
      isVisibleSet(s) &&
      (practiceUI.practiceSkill === 'Semua' || s.skill === practiceUI.practiceSkill) &&
      (practiceSelection.practiceLevel === 'Semua' || s.level === practiceSelection.practiceLevel),
  ).sort((a, b) => Number(!a.questions) - Number(!b.questions));
}

function trainingPlan(i) {
  return trainingTasks(i).map(([label, id]) => [label, resolveSetId(id)]);
}

function guidePlan(w) {
  return weeklyTaskPlan(w).map((s) =>
    s.set && setVersions.has(s.set)
      ? {
          ...s,
          set: resolveSetId(s.set),
          time: (getSet(resolveSetId(s.set))?.minutes || 25) + ' menit untuk mulai',
        }
      : s,
  );
}

function nextSet(skill, topic, current, level) {
  const levels = ['Easy', 'Medium', 'Hard'],
    distance = (s) => Math.abs(levels.indexOf(s.level) - Math.max(0, levels.indexOf(level)));
  return BANK.filter(
    (s) =>
      isVisibleSet(s) &&
      s.id !== resolveSetId(current) &&
      s.skill === skill &&
      (!topic || s.questions?.some((q) => q.topic === topic)),
  ).sort(
    (a, b) => Number(!!latestSet(a.id)) - Number(!!latestSet(b.id)) || distance(a) - distance(b),
  )[0];
}

function guideFind(id) {
  return guidePlan().find((s) => s.id === id);
}

export { filtered, guideFind, guidePlan, nextSet, trainingPlan };
