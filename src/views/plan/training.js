import { scheduledWeek } from '../../models/plan/band-targets.js';
import { practiceUI, trainingUI } from '../../models/core/runtime.js';
import { roadDate } from '../../models/plan/roadmap.js';
import { current, gt42Idp, mock, phase } from '../../models/plan/training.js';
import { mockUrl } from '../../models/practice/diagnostics.js';
import { filtered, trainingPlan } from '../../models/practice/packs.js';
import { getSet, latestSet } from '../../models/practice/session.js';
import { range } from '../../models/shared/date.js';
import { link } from '../practice/diagnostics.js';
import { practiceSetList } from '../practice/list.js';
import { weeklyMockSection } from '../practice/mock.js';
import { esc } from '../shared/dom.js';
import { action, badge } from '../shared/ui.js';

function pager() {
  const n = filtered().length;
  return n > 12
    ? '<div class="card gt42-pager row">' +
        (practiceUI.pageIndex > 0
          ? action('‹ Sebelumnya', 'gt42-page', 'secondary', String(practiceUI.pageIndex - 1))
          : '') +
        '<span>Halaman ' +
        (practiceUI.pageIndex + 1) +
        ' dari ' +
        Math.ceil(n / 12) +
        ' · ' +
        n +
        ' paket</span>' +
        (practiceUI.pageIndex + 1 < Math.ceil(n / 12)
          ? action('Berikutnya ›', 'gt42-page', 'secondary', String(practiceUI.pageIndex + 1))
          : '') +
        '</div>'
    : '';
}

function planPanel() {
  const i = trainingUI.index ?? current(),
    m = mock(i);
  return (
    '<section class="card section gt42-plan"><div class="between"><div><div class="overline">IELTS 2027 · 42 MINGGU</div><h2>Minggu ' +
    (i + 1) +
    ' · ' +
    esc(phase(i)) +
    '</h2><p class="subtitle">' +
    esc(range(roadDate(i))) +
    ' · pilih prioritas; tidak wajib selesaikan semuanya.</p></div>' +
    badge('Target 8.0', 'teal') +
    '</div><div class="row gt42-week-nav">' +
    (i > 0 ? action('‹ Minggu lalu', 'gt42-week', 'secondary', String(i - 1)) : '') +
    (i < 41 ? action('Minggu depan ›', 'gt42-week', 'secondary', String(i + 1)) : '') +
    action('Minggu ini', 'gt42-week', 'link-button', 'current') +
    '</div><div class="gt42-plan-grid">' +
    trainingPlan(i)
      .map(([label, id]) => {
        const s = getSet(id),
          a = latestSet(id);
        return (
          '<div class="gt42-plan-item"><small class="muted">' +
          esc(label) +
          '</small><strong>' +
          esc(s.title) +
          '</strong><small>' +
          s.minutes +
          ' min · ' +
          esc(s.level) +
          (a ? ' · Sudah dicoba' : '') +
          '</small>' +
          action(a ? 'Review / ulangi' : 'Mulai latihan', 'pstart', 'secondary', id) +
          '</div>'
        );
      })
      .join('') +
    '</div><div class="gt-coach-item"><h3>' +
    esc(scheduledWeek(roadDate(i)) ? 'Mock terjadwal · ' + m[0] : 'Minggu review · mock opsional') +
    '</h3><p>' +
    esc(m[1]) +
    '</p><p class="small muted">' +
    esc(m[3]) +
    ' Mock menggantikan sebagian jam IELTS dalam alokasi 10–12 jam IELTS + karier.</p><div class="row">' +
    link(m[1], m[2]) +
    link('IDP Academic', gt42Idp) +
    link('British Council', mockUrl) +
    link('Cambridge 20 Academic', 'https://shop.cambridge.org/english/product/2700250101') +
    link(
      'Cambridge 21 Academic (catalogue)',
      'https://shop.cambridge.org/english/family/2100169902',
    ) +
    action('Catat jadwal & hasil', 'gt42-mock', 'primary', roadDate(i)) +
    '</div><p class="small muted">Bank internal mini-practice original; full mock dan audio autentik tersedia di sumber resmi. Jangan menyetarakan skor mini-test dengan band IELTS.</p></div></section>'
  );
}

function practicePlanAndSets() {
  const bank = practiceSetList();
  return planPanel() + bank + pager();
}

function weeklyTrainingSection() {
  return (
    weeklyMockSection() +
    '<div class="card section gt-coach"><div class="between"><div><h2>Latihan sesuai minggu roadmap</h2><p class="subtitle">Minggu ' +
    (current() + 1) +
    ' · ' +
    esc(phase(current())) +
    '</p></div>' +
    action('Buka latihan minggu ini', 'gt42-open', 'primary') +
    '</div></div>'
  );
}

export { practicePlanAndSets, weeklyTrainingSection };
