import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { flushTimer } from '../daily/timer.js';
import { scholarshipUI, stopwatch, workspace } from '../../models/core/runtime.js';
import { dailyFind, dailyRecord } from '../../models/daily/log.js';
import { wordCount } from '../../models/practice/scoring.js';
import { scholarshipState, shEssay, shNames, shWeights } from '../../models/scholarships/hub.js';
import { monday, today } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import {
  renderScholarshipAllocationFields,
  renderScholarshipSessionFields,
  renderScholarshipFields,
  renderShEditFields,
} from '../../views/scholarships/hub.js';
import { $ } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';

function shEdit(k, id) {
  const data = scholarshipState(),
    old = data[k].find((x) => x.id === id),
    o = old || {
      id: uid(),
      app: scholarshipUI.shFilter === 'all' ? '' : scholarshipUI.shFilter,
    };
  const body = renderScholarshipFields(data, k, o);
  modal(
    (old ? 'Edit ' : 'Tambah ') + shNames[k],
    renderShEditFields(body),
    (d) => {
      if (
        !d.name.trim() ||
        (d.source && !/^https:\/\//i.test(d.source)) ||
        (k === 'req' && !d.app)
      ) {
        toast('Isi judul, pilih program untuk syarat, dan gunakan link HTTPS.');
        return false;
      }
      if (k === 'essays') {
        shEssay.forEach((_, i) => (d['step' + i] = !!d['step' + i]));
        if (o.draft !== d.draft && o.draft)
          (o.versions ??= []).unshift({
            text: o.draft,
            notes: o.notes,
            date: today(),
          });
      }
      Object.assign(o, d);
      if (!old) data[k].push(o);
    },
    {
      del:
        old && k !== 'apps'
          ? () => {
              data[k] = data[k].filter((x) => x.id !== o.id);
            }
          : null,
    },
  );
  if (k === 'essays') {
    const update = () => {
      const n = wordCount($('#modalBody [name="draft"]').value),
        max = +$('#modalBody [name="limit"]').value;
      $('#shwords').textContent =
        n + ' kata' + (max ? ' / ' + max + (n > max ? ' · melebihi batas' : '') : '');
    };
    for (const name of ['draft', 'limit']) $('#modalBody [name="' + name + '"]').oninput = update;
    update();
  }
}

function handleScholarshipActions(a, id = '') {
  if (!a.startsWith('sh-')) return false;
  const d = scholarshipState();
  if (a === 'sh-open') {
    scholarshipUI.shView = 'Ringkasan';
    scholarshipUI.shFilter = 'all';
    go('scholar');
  }
  if (a === 'sh-view') {
    if (stopwatch.session && !stopwatch.session.paused) flushTimer();
    scholarshipUI.shView = id;
    render();
  }
  if (a === 'sh-pick') {
    scholarshipUI.shView = 'Program';
    scholarshipUI.shFilter = id;
    render();
    document.querySelector('.sh8 .shgrid + .between')?.scrollIntoView({
      block: 'center',
    });
  }
  if (a === 'sh-edit') shEdit(...id.split('|'));
  if (a === 'sh-weights' || a === 'sh-hours') {
    const h = a === 'sh-hours',
      labels = h ? ['IELTS', 'Beasiswa', 'Karier'] : Object.keys(shWeights);
    modal(
      h ? 'Alokasi mingguan · jam' : 'Bobot kecocokan · total 100',
      renderScholarshipAllocationFields(labels, h, d),
      (v) => {
        const nums = labels.map((_, i) => +v['n' + i]),
          sum = nums.reduce((a, b) => a + b, 0);
        if (h ? sum < 10 || sum > 12 : sum !== 100) {
          toast(h ? 'Atur total 10–12 jam' : 'Total harus 100');
          return false;
        }
        if (h) {
          d.hours = nums;
          const k = monday();
          if (workspace.state.weeks[k]) workspace.state.weeks[k].target = sum;
        } else labels.forEach((l, i) => (d.weights[l] = nums[i]));
      },
    );
  }
  if (a === 'sh-log')
    modal('Catat satu sesi', renderScholarshipSessionFields(), (v) => {
      if (!v.title.trim() || !(+v.min > 0 && +v.min <= 720)) {
        toast('Isi judul dan durasi 1–720 menit');
        return false;
      }
      const tags = ['IELTS', 'Beasiswa', 'Karier'].filter((x) => v[x] || x === v.category),
        key = uid();
      dailyRecord(
        today(),
        {
          id: key,
          category: v.category,
          title: v.title,
          skill: tags.join(' · '),
          source: 'manual-entry',
          tags,
        },
        v.min * 60000,
      );
      dailyFind(today(), key).note = v.notes;
    });
  return true;
}

function initScholarshipsHub() {
  document.addEventListener('change', (e) => {
    if (e.target.id === 'shfilter') {
      scholarshipUI.shFilter = e.target.value;
      render();
    }
  });
}

export { handleScholarshipActions, initScholarshipsHub };
