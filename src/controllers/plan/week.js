import { $ } from '../../views/shared/dom.js';
import { PROJECTS } from '../../models/career/lab.js';
import { practiceUI, workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { guideState } from '../../models/plan/week.js';
import { guideFind } from '../../models/practice/packs.js';
import { getSet } from '../../models/practice/session.js';
import { monday } from '../../models/shared/date.js';
import { renderGuideActionFields, renderGuideProjectFields } from '../../views/plan/week.js';
import { toast } from '../../views/shared/ui.js';
import { clAddProject } from '../career/lab.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { startPractice } from '../practice/session.js';

function guideProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  modal(
    p.title,
    renderGuideProjectFields(p),
    () => {
      setTimeout(() => clAddProject(id), 0);
    },
    {
      submit: 'Buka / tambah ke tracker',
    },
  );
}

function guideAction(a, id) {
  switch (a) {
    case 'guide-mode':
      guideState().mode = id === 'light' ? 'light' : 'normal';
      save(false);
      render();
      return true;
    case 'guide-today':
      workspace.week = monday();
      go('home');
      return true;
    case 'guide-detail':
      go('overview');
      return true;
    case 'guide-reflect':
      go('overview');
      setTimeout(
        () =>
          $('#win')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          }),
        50,
      );
      return true;
    case 'guide-open': {
      const s = guideFind(id);
      if (!s) return true;
      if (s.kind === 'practice' && getSet(s.set)) {
        workspace.tab = 'practice';
        startPractice(s.set);
      } else if (['loomi', 'intervention', 'automation'].includes(s.kind)) guideProject(s.kind);
      else if (s.kind === 'review') guideAction('guide-reflect');
      else if (s.kind === 'radar' || s.kind === 'interview') {
        practiceUI.careerTab = s.kind;
        go('careerlab');
      } else if (s.group === 'IELTS') go('ielts');
      else {
        workspace.state.selectedRole = getWeek().focusRole;
        go('career');
      }
      return true;
    }
    case 'guide-edit': {
      const s = guideFind(id);
      if (!s) return true;
      modal('Ubah checkpoint', renderGuideActionFields(s), (d) => {
        if (!d.name.trim()) return false;
        guideState().edits[id] = d;
      });
      return true;
    }
    default:
      return false;
  }
}

function guideChange(e) {
  const id = e.target.dataset.guideDone;
  if (!id) return false;
  guideState().done[id] = e.target.checked;
  save(false);
  render();
  if (e.target.checked) toast('Nice! Satu langkah lebih maju.');
  return true;
}

export { guideAction, guideChange };
