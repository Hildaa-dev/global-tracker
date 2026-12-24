import { render } from '../core/controller.js';
import { go } from '../core/router.js';
import { practiceUI, trainingUI } from '../../models/core/runtime.js';
import { current } from '../../models/plan/training.js';

function handlePlanActions(a, id) {
  if (a === 'gt42-week') {
    trainingUI.index = id === 'current' ? current() : Math.max(0, Math.min(41, Number(id) || 0));
    render();
    return true;
  }
  if (a === 'gt42-page') {
    practiceUI.pageIndex = Math.max(0, Number(id) || 0);
    render();
    document.querySelector('.practice-filters')?.scrollIntoView?.({
      block: 'start',
      behavior: 'smooth',
    });
    return true;
  }
  if (a === 'gt42-mock') {
    practiceUI.mockWeek = id;
    practiceUI.practiceView = 'mock';
    go('practice');
    return true;
  }
  if (a === 'gt42-open') {
    trainingUI.index = current();
    practiceUI.practiceView = 'bank';
    go('practice');
    return true;
  }
  return false;
}

export { handlePlanActions };
