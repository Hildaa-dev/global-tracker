import { workspace } from '../../models/core/runtime.js';
import { getWeek, newRole } from '../../models/core/store.js';
import { makeTask } from '../../models/plan/tasks.js';
import { shift, today } from '../../models/shared/date.js';
import { cap, n, uid } from '../../models/shared/values.js';
import {
  renderAddRoleFields,
  renderLogModalFields,
  renderProjectModalFields,
  renderSettingsFields,
  renderTaskModalFields,
} from '../../views/core/forms.js';
import { $, dialog } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';
import { render } from './controller.js';
import { save } from './store.js';

let modalSubmit = null;

function modal(title, body, onSubmit, { submit = 'Simpan', del = null } = {}) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = body;
  $('#submitModal').textContent = submit;
  $('#submitModal').hidden = false;
  $('#cancelModal').textContent = 'Batal';
  const old = $('#delModal');
  if (old) old.remove();
  if (del) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'delModal';
    b.className = 'danger';
    b.textContent = 'Hapus';
    b.onclick = () => {
      if (confirm('Hapus catatan ini?')) {
        del();
        dialog.close();
        save();
        render();
      }
    };
    $('.modal-actions').prepend(b);
  }
  modalSubmit = onSubmit;
  dialog.showModal();
}

function settings() {
  const w = getWeek();
  modal('Target & fokus minggu ini', renderSettingsFields(w), (d) => {
    Object.assign(w, {
      target: Math.min(12, Math.max(10, n(d.target))),
      level: d.level,
      focusIELTS: d.focusIELTS,
      focusRole: d.focusRole,
    });
    workspace.state.selectedRole = d.focusRole;
  });
}

function taskModal(id, cat) {
  const w = getWeek(),
    existing = w.tasks.find((t) => t.id === id),
    t = existing || makeTask(cat || 'IELTS', '', 1);
  modal(
    existing ? 'Edit kegiatan' : 'Tambah kegiatan',
    renderTaskModalFields(t),
    (d) => {
      if (!d.title.trim()) {
        toast('Isi nama kegiatan.');
        return false;
      }
      Object.assign(t, {
        title: d.title.trim(),
        category: d.category,
        priority: d.priority,
        plan: cap(d.plan, 168),
        actual: cap(d.actual, 168),
        done: d.done === 'on',
      });
      if (!existing) w.tasks.push(t);
    },
    {
      del: existing ? () => (w.tasks = w.tasks.filter((x) => x.id !== id)) : null,
    },
  );
}

function logModal(id, type) {
  const w = getWeek(),
    existing = w.logs.find((x) => x.id === id),
    l = existing || {
      id: uid(),
      date: today(),
      type: type || 'Writing Task 2',
      title: '',
      minutes: 30,
      score: '',
      result: '',
      feedback: '',
      next: '',
    };
  if (!existing && (l.date < workspace.week || l.date > shift(workspace.week, 6)))
    l.date = workspace.week;
  modal(
    existing ? 'Edit latihan' : 'Catat latihan IELTS',
    renderLogModalFields(l),
    (d) => {
      if (!d.title.trim()) {
        toast('Isi judul latihan.');
        return false;
      }
      if (d.date < workspace.week || d.date > shift(workspace.week, 6)) {
        toast('Pilih tanggal pada minggu yang sedang dibuka.');
        return false;
      }
      Object.assign(l, {
        ...d,
        title: d.title.trim(),
        minutes: cap(d.minutes, 1440),
        score: d.score === '' ? '' : cap(d.score, 9),
      });
      if (!existing) w.logs.push(l);
    },
    {
      del: existing ? () => (w.logs = w.logs.filter((x) => x.id !== id)) : null,
    },
  );
}

function projectModal(id) {
  const existing = workspace.state.projects.find((p) => p.id === id),
    p = existing || {
      id: uid(),
      title: '',
      role: workspace.state.selectedRole,
      status: 'Ide',
      description: '',
      evidence: '',
      next: '',
    };
  modal(
    existing ? 'Edit portofolio' : 'Tambah proyek portofolio',
    renderProjectModalFields(p),
    (d) => {
      if (!d.title.trim()) {
        toast('Isi nama proyek.');
        return false;
      }
      Object.assign(p, d, {
        title: d.title.trim(),
      });
      if (!existing) workspace.state.projects.push(p);
    },
    {
      del: existing
        ? () => (workspace.state.projects = workspace.state.projects.filter((x) => x.id !== id))
        : null,
    },
  );
}

function addRole() {
  modal('Tambah target role', renderAddRoleFields(), (d) => {
    if (!d.name.trim()) {
      toast('Isi nama role.');
      return false;
    }
    const r = newRole(d.name.trim(), d.gap);
    workspace.state.roles.push(r);
    workspace.state.selectedRole = r.id;
  });
}

function initCoreForms() {
  $('#modalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!modalSubmit) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const result = modalSubmit(data);
    if (result !== false) {
      dialog.close();
      save();
      render();
    }
  });
  $('#closeModal').onclick = $('#cancelModal').onclick = () => dialog.close();
}

export { addRole, initCoreForms, logModal, modal, projectModal, settings, taskModal };
