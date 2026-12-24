import { render } from '../core/controller.js';
import { modal, projectModal } from '../core/forms.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { CL, INTERVIEW, PROJECTS, clJob, clJobState } from '../../models/career/lab.js';
import { careerFilters, practiceUI, workspace } from '../../models/core/runtime.js';
import { today } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import { roleBy } from '../../models/shared/ui.js';
import {
  renderClAddJobFields,
  renderClInterviewModalFields,
  renderClJobModalFields,
} from '../../views/career/lab.js';
import { toast } from '../../views/shared/ui.js';

function clJobModal(id) {
  const j = clJob(id);
  if (!j) return;
  let a = clJobState(id);
  modal('Tracker lamaran · ' + j.company, renderClJobModalFields(a), (d) => {
    CL().jobs[id] = d;
  });
}

function clAddJob() {
  modal('Tambah lowongan dari update mingguan', renderClAddJobFields(), (d) => {
    if (!d.name.trim() || !d.company.trim() || !/^https?:\/\//.test(d.li)) {
      toast('Isi role, perusahaan dan tautan LinkedIn.');
      return false;
    }
    const id = 'custom-' + uid();
    CL().extra.unshift({
      ...d,
      id,
      fit: 'Manual',
      source: 'Input pengguna; recheck sebelum apply',
    });
    CL().jobs[id] = {
      stage: 'Watchlist',
      note: '',
      next: 'Verifikasi sumber resmi',
    };
  });
}

function clAddProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  const c = CL();
  let ex = workspace.state.projects.find((x) => x.id === c.projectIds[id]);
  if (!ex) {
    const role =
      workspace.state.roles.find((x) => x.name === p.role) || roleBy(workspace.state.selectedRole);
    ex = {
      id: uid(),
      title: p.title,
      role: role.id,
      status: 'Ide',
      description: [
        p.problem,
        'Stack: ' + p.stack,
        'Deliverables: ' + p.deliver.join('; '),
        'Validasi: ' + p.metric,
      ].join('\n'),
      evidence: '',
      next: p.first,
    };
    workspace.state.projects.push(ex);
    c.projectIds[id] = ex.id;
    save();
  }
  go('career');
  projectModal(ex.id);
}

function clInterviewModal(id) {
  const q = INTERVIEW[Number(id)],
    a = CL().interviews[id] || {};
  if (!q) return;
  modal('Interview practice', renderClInterviewModalFields(q, a), (d) => {
    CL().interviews[id] = {
      ...d,
      date: today(),
    };
  });
}

function careerLabAction(a, id) {
  switch (a) {
    case 'cl-open':
      go('careerlab');
      return true;
    case 'cl-tab':
      practiceUI.careerTab = id;
      render();
      return true;
    case 'cl-job':
      clJobModal(id);
      return true;
    case 'cl-addjob':
      clAddJob();
      return true;
    case 'cl-project':
      clAddProject(id);
      return true;
    case 'cl-interview':
      clInterviewModal(id);
      return true;
    case 'cl-career':
      go('career');
      return true;
    default:
      return false;
  }
}

function careerLabChange(e) {
  let d = e.target.dataset;
  if (d.clFilter) {
    switch (d.clFilter) {
      case 'cl-role':
        careerFilters.clFilter = e.target.value;
        break;
      case 'cl-geo':
        careerFilters.clGeo = e.target.value;
        break;
      case 'cl-proj':
        careerFilters.clProject = e.target.value;
        break;
      case 'cl-int':
        careerFilters.clInterview = e.target.value;
        break;
    }
    render();
    return true;
  }
  if (d.clskill !== undefined) {
    CL().skills[d.clskill] = e.target.checked;
    save();
    render();
    return true;
  }
  return false;
}

export { careerLabAction, careerLabChange, clAddProject };
