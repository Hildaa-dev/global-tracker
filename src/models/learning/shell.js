import { stopwatch, studyUI, workspace } from '../core/runtime.js';
import { sectionNames } from './store.js';
import { scholarshipContext } from '../scholarships/hub.js';

function studyContext() {
  return workspace.tab === 'lab9'
    ? {
        id: stopwatch.session.meta.id + '-lab9-' + studyUI.activePane,
        source: 'stopwatch',
        category: 'IELTS',
        skill: [
          'Vocabulary',
          'Review',
          'Review',
          'Listening',
          'Writing',
          'Review',
          'Reading',
          'Listening',
          'Speaking',
          'Writing',
          'Grammar',
          'Review',
        ][studyUI.activePane],
        title: sectionNames[studyUI.activePane],
      }
    : scholarshipContext();
}

export { studyContext };
