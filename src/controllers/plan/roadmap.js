import { roadmapUI, workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { total } from '../../models/plan/dashboard.js';
import {
  monthNames,
  roadIndex,
  roadWeeks,
  roadmapState,
  roadmapTasks,
  trackerDefs,
} from '../../models/plan/roadmap.js';
import { skills } from '../../models/plan/scores.js';
import { today } from '../../models/shared/date.js';
import { n, uid } from '../../models/shared/values.js';
import {
  renderAllocationModalFields,
  renderExamModalFields,
  renderMonthModalFields,
  renderTrackerModalFields,
  renderTrackerModalInputs,
} from '../../views/plan/roadmap.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';

function trackerModal(type, id) {
  const def = trackerDefs[type];
  if (!def) return;
  const existing = roadmapState()[type].find((x) => x.id === id);
  const item = existing || {
    id: uid(),
    date: today(),
  };
  const inputs = renderTrackerModalInputs(def, item);
  modal(
    (existing ? 'Edit ' : 'Tambah ') + def.title,
    renderTrackerModalFields(inputs),
    (d) => {
      if (!String(d[def.key] || '').trim()) {
        toast('Isi kolom utama.');
        return false;
      }
      if (type === 'cambridge' && d.raw !== '' && d.max !== '' && Number(d.raw) > Number(d.max)) {
        toast('Jumlah benar tidak boleh melebihi jumlah soal.');
        return false;
      }
      Object.assign(item, d);
      if (!existing) roadmapState()[type].push(item);
    },
    {
      del: existing
        ? () => {
            roadmapState()[type] = roadmapState()[type].filter((x) => x.id !== id);
          }
        : null,
    },
  );
}

function monthModal(k) {
  const idx = Number(k.slice(-2)) - 1;
  if (idx < 0 || idx > 9) return;
  const item = roadmapState().monthly[k] || {
    date: k + '-01',
    source: '',
    scores: {},
    notes: '',
    next: '',
  };
  modal('Assessment ' + monthNames[idx], renderMonthModalFields(item), (d) => {
    if (!d.date.startsWith(k)) {
      toast('Pilih tanggal dalam bulan assessment.');
      return false;
    }
    roadmapState().monthly[k] = {
      date: d.date,
      source: d.source,
      scores: Object.fromEntries(skills.map((s) => [s, d[s] === '' ? '' : Number(d[s])])),
      notes: d.notes,
      next: d.next,
    };
  });
}

function allocationModal(template = false) {
  const w = getWeek(),
    i = roadIndex(workspace.week),
    current = total(w, 'IELTS', 'plan');
  modal(
    template ? 'Template jadwal sesuai fase' : 'Atur alokasi belajar',
    renderAllocationModalFields(w, template, i, current),
    (d) => {
      const h = Number(d.hours),
        ih = Number(d.ielts);
      if (h < 10 || h > 12 || ih < 0 || ih > h) {
        toast('Alokasi IELTS harus berada dalam target 10–12 jam gabungan.');
        return false;
      }
      w.target = h;
      for (const [cat, hours] of [
        ['IELTS', ih],
        ['Karier', h - ih],
      ]) {
        const tasks = w.tasks.filter((t) => t.category === cat);
        if (!tasks.length) {
          w.tasks.push(...roadmapTasks(i, h, ih).filter((t) => t.category === cat));
          continue;
        }
        const sum = tasks.reduce((a, t) => a + Math.max(0.25, n(t.plan)), 0);
        let left = Math.round(hours * 4);
        tasks.forEach((t, j) => {
          let q =
            j === tasks.length - 1
              ? left
              : Math.min(left, Math.round((Math.max(0.25, n(t.plan)) / sum) * hours * 4));
          t.plan = q / 4;
          left -= q;
        });
      }
      if (template && i >= 0) w.focusIELTS = roadWeeks[i][0];
    },
  );
}

function examModal() {
  modal('Tanggal target IELTS', renderExamModalFields(), (d) => {
    if (!/^2027-10-(0[1-9]|[12][0-9]|3[01])$/.test(d.date)) {
      toast('Pilih tanggal valid pada Oktober 2027.');
      return false;
    }
    roadmapState().examDate = d.date;
  });
}

function roadAction(a, id) {
  switch (a) {
    case 'goroad':
      roadmapUI.roadView = 'plan';
      go('roadmap');
      break;
    case 'roadhome':
      go('home');
      break;
    case 'roadview':
      roadmapUI.roadView = id;
      go('roadmap');
      break;
    case 'roadphase':
      roadmapUI.phaseChoice = Number(id);
      render();
      break;
    case 'roadweek':
      workspace.week = id;
      go('home');
      break;
    case 'roadadd':
      trackerModal(id);
      break;
    case 'roadedit': {
      let [t, x] = id.split('|');
      trackerModal(t, x);
      break;
    }
    case 'roadmonth':
      monthModal(id);
      break;
    case 'examdate':
      examModal();
      break;
    case 'alloc':
      allocationModal();
      break;
    case 'roadtemplate':
      allocationModal(true);
      break;
    default:
      return false;
  }
  return true;
}

export { roadAction };
