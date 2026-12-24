import { filterGrammarList } from '../../views/studio/grammar.js';
import { attachMedia, clearMedia, discard } from '../studio/media.js';
import { refreshStatus } from '../../views/studio/usage.js';
import { renderBase } from '../core/router.js';
import { practiceUI, studyUI, workspace } from '../../models/core/runtime.js';
import { dueWords, learningState } from '../../models/learning/store.js';
import { skillProgress } from '../../models/practice/adaptive.js';
import { today } from '../../models/shared/date.js';
import { syncNavigation } from '../../views/core/navigation.js';
import {
  filterSavedWords,
  renderStudyBanner,
  renderLearningWorkspace,
} from '../../views/learning/shell.js';
import { $, app } from '../../views/shared/dom.js';

function renderWorkspace() {
  clearMedia();
  $('#nCapture').hidden = true;
  if (workspace.tab !== 'lab9') {
    discard();
    studyUI.revealedWordId = false;
    const out = renderBase();
    if (
      workspace.tab === 'home' ||
      (workspace.tab === 'practice' && practiceUI.practiceView === 'bank')
    ) {
      const count = dueWords().length + skillProgress().filter((r) => r.due).length,
        done = learningState().days[today()]?.versions.length;
      const focus = app.querySelector('.v14-start');
      if (focus) focus.insertAdjacentHTML('afterend', renderStudyBanner(count, done));
      else app.insertAdjacentHTML('afterbegin', renderStudyBanner(count, done));
    }
    return out;
  }
  syncNavigation();
  $('#crumb').textContent = 'Ruang IELTS';
  const rows = skillProgress(),
    total = dueWords().length + rows.filter((r) => r.due).length;
  app.innerHTML = renderLearningWorkspace(total, rows);
  attachMedia();
  refreshStatus();
  if (studyUI.activePane === 0) filterSavedWords();
  if (studyUI.activePane === 10) filterGrammarList();
}

export { renderWorkspace };
