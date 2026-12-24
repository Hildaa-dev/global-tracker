import { practiceSelection, practiceUI, stopwatch, workspace } from '../core/runtime.js';
import { getAttempt, getSet } from '../practice/session.js';

function activeStudyContext() {
  if (workspace.tab === 'practice') {
    const a =
      practiceUI.practiceView === 'result' && practiceSelection.activeAttempt
        ? getAttempt(practiceSelection.activeAttempt)
        : null;
    const s =
      practiceUI.practiceView === 'test'
        ? getSet(practiceSelection.activeSet)
        : a
          ? getSet(a.set)
          : null;
    if (s)
      return practiceUI.practiceView === 'test'
        ? {
            id: 'practice-' + s.id,
            source: 'practice',
            category: 'IELTS',
            skill: s.skill,
            title: s.title,
          }
        : {
            id: stopwatch.session.meta.id + '-review-' + s.id,
            source: 'stopwatch',
            category: 'IELTS',
            skill: s.skill,
            title: 'Review · ' + s.title,
          };
  }
  return stopwatch.session.meta;
}

export { activeStudyContext };
