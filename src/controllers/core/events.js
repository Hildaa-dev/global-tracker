import { careerLabAction, careerLabChange } from '../career/lab.js';
import { backup, exportData } from './backup.js';
import { practiceAction, render } from './controller.js';
import { addRole, logModal, projectModal, settings, taskModal } from './forms.js';
import { go, switchWeek } from './router.js';
import { save } from './store.js';
import { roadAction } from '../plan/roadmap.js';
import { guideAction, guideChange } from '../plan/week.js';
import { practiceChange, practiceInput } from '../practice/session.js';
import { workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { roadmapState } from '../../models/plan/roadmap.js';
import { monday, shift } from '../../models/shared/date.js';
import { cap, n } from '../../models/shared/values.js';
import { roleBy } from '../../models/shared/ui.js';
import { $, app } from '../../views/shared/dom.js';

function initCoreEvents() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-action]');
    if (!b) return;
    e.preventDefault();
    const { action: a, id } = b.dataset;
    if (guideAction(a, id) || careerLabAction(a, id) || practiceAction(a, id) || roadAction(a, id))
      return;
    switch (a) {
      case 'prev':
        switchWeek(shift(workspace.week, -7));
        break;
      case 'next':
        switchWeek(shift(workspace.week, 7));
        break;
      case 'current':
        switchWeek(monday());
        break;
      case 'openweek':
        workspace.week = id;
        go('home');
        break;
      case 'goielts':
        go('ielts');
        break;
      case 'gocareer':
        workspace.state.selectedRole = getWeek().focusRole;
        save(false);
        go('career');
        break;
      case 'settings':
        settings();
        break;
      case 'addtask':
        taskModal(null, id);
        break;
      case 'edittask':
        taskModal(id);
        break;
      case 'newlog':
        logModal(null, id);
        break;
      case 'editlog':
        logModal(id);
        break;
      case 'selectrole':
        workspace.state.selectedRole = id;
        save(false);
        render();
        break;
      case 'addrole':
        addRole();
        break;
      case 'addproject':
        projectModal();
        break;
      case 'editproject':
        projectModal(id);
        break;
      case 'backup':
        backup();
        break;
      case 'export':
        exportData();
        break;
      case 'import':
        $('#importFile').click();
        break;
    }
  });
  app.addEventListener('change', (e) => {
    if (guideChange(e) || careerLabChange(e) || practiceChange(e)) return;
    let el = e.target,
      w = getWeek(),
      d = el.dataset;
    if (d.grammar !== undefined) {
      roadmapState().grammar[Number(d.grammar)] = el.checked;
      save();
      render();
    } else if (d.taskDone) {
      const t = w.tasks.find((x) => x.id === d.taskDone);
      if (t) {
        t.done = el.checked;
        save();
        render();
      }
    } else if (d.taskActual) {
      const t = w.tasks.find((x) => x.id === d.taskActual);
      if (t) {
        t.actual = cap(el.value, 168);
        save();
        render();
      }
    } else if (d.score) {
      const v = el.value;
      w.scores[d.score] = v === '' ? '' : Math.min(9, Math.round(n(v) * 2) / 2);
      save();
      render();
    } else if (d.roleCheck !== undefined) {
      roleBy(workspace.state.selectedRole).readiness[Number(d.roleCheck)] = el.checked;
      save();
      render();
    } else if (d.roleField) {
      roleBy(workspace.state.selectedRole)[d.roleField] = el.value;
      save();
      if (d.roleField === 'priority') render();
    } else if (d.weekField) {
      w[d.weekField] = el.value;
      save();
    }
  });
  app.addEventListener('input', (e) => {
    if (practiceInput(e)) return;
    const d = e.target.dataset;
    if (d.weekField) {
      getWeek()[d.weekField] = e.target.value;
      save(false);
    } else if (d.roleField && e.target.tagName === 'TEXTAREA') {
      roleBy(workspace.state.selectedRole)[d.roleField] = e.target.value;
      save(false);
    }
  });
}

export { initCoreEvents };
