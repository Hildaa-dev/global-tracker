import { workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { total } from '../../models/plan/dashboard.js';
import { ROAD_START, roadIndex } from '../../models/plan/roadmap.js';
import { guideState } from '../../models/plan/week.js';
import { guidePlan } from '../../models/practice/packs.js';
import { getSet } from '../../models/practice/session.js';
import { monday, range } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { roleBy } from '../../models/shared/ui.js';
import { linkOut } from '../career/lab.js';
import { esc } from '../shared/dom.js';
import { action, field, textField, weekHeader } from '../shared/ui.js';

function guideStep(s, g) {
  const done = !!g.done[s.id];
  return (
    '<article class="guide-step ' +
    (done ? 'is-done' : '') +
    '"><label class="guide-check"><input type="checkbox" class="check" data-guide-done="' +
    s.id +
    '" ' +
    (done ? 'checked' : '') +
    ' aria-label="Selesaikan ' +
    esc(s.name) +
    '"><span class="guide-checkmark" aria-hidden="true"></span></label><div class="guide-step-body"><div class="guide-meta"><span class="guide-tag ' +
    (s.group === 'Karier' ? 'career-tag' : '') +
    '">' +
    esc(s.group) +
    '</span><span>' +
    esc(s.time) +
    '</span></div><h3>' +
    esc(s.name) +
    '</h3><p>' +
    esc(s.desc) +
    '</p>' +
    (s.set && getSet(s.set)
      ? '<p class="guide-resource">Latihan pilihan: ' + esc(getSet(s.set).title) + '</p>'
      : '') +
    '<div class="row">' +
    action(
      done
        ? 'Buka lagi'
        : s.kind === 'practice'
          ? 'Buka latihan'
          : s.kind === 'review'
            ? 'Tulis refleksi'
            : s.kind === 'loomi' || s.kind === 'intervention' || s.kind === 'automation'
              ? 'Lihat brief proyek'
              : 'Buka ' + (s.group === 'IELTS' ? 'IELTS' : 'karier'),
      'guide-open',
      'secondary',
      s.id,
    ) +
    action('Ubah', 'guide-edit', 'link-button', s.id) +
    '</div></div></article>'
  );
}

function weeklyTasks() {
  const w = getWeek(),
    g = guideState(w),
    steps = guidePlan(w),
    visible = g.mode === 'light' ? steps.slice(0, 2) : steps,
    done = visible.filter((s) => g.done[s.id]).length,
    next = visible.find((s) => !g.done[s.id]),
    i = roadIndex(workspace.week),
    r = roleBy(w.focusRole),
    actual = total(w, null, 'actual');
  return (
    '<div class="guide-home">' +
    '<div class="guide-top"><div><p class="guide-date">' +
    esc(range(workspace.week)) +
    (i >= 0 ? ' · Minggu ' + (i + 1) + ' dari 42' : '') +
    '</p><h1>' +
    (workspace.week === monday() ? 'Minggu ini, pelan tapi maju.' : 'Fokus minggu pilihan') +
    '</h1><p class="guide-intro">Satu fokus English, satu fokus karier. Nggak perlu menyelesaikan semuanya sekaligus.</p></div><div class="guide-week">' +
    weekHeader() +
    (workspace.week !== monday()
      ? action('Kembali ke minggu ini', 'guide-today', 'link-button')
      : '') +
    '</div></div>' +
    '<section class="guide-hero"><div class="guide-hero-main"><div class="guide-kicker">' +
    (next ? 'LANGKAH BERIKUTNYA' : 'TARGET KECIL TERCAPAI') +
    '</div><h2>' +
    esc(next ? next.name : 'Good job, By!') +
    '</h2><p>' +
    esc(
      next
        ? next.desc
        : 'Lo sudah menyelesaikan checkpoint pilihan minggu ini. Boleh lanjut belajar kalau masih punya energi, atau istirahat dulu.',
    ) +
    '</p>' +
    (next
      ? action('Mulai dari sini', 'guide-open', 'primary', next.id)
      : action('Catat refleksi', 'guide-reflect', 'primary')) +
    '</div><div class="guide-progress"><div class="guide-circle" style="--completion:' +
    Math.round((done / visible.length) * 100) +
    '%"><div><strong>' +
    done +
    '/' +
    visible.length +
    '</strong><span>checkpoint</span></div></div><p>' +
    fmt(actual) +
    ' jam tercatat<br><span>Target normal ' +
    fmt(w.target) +
    ' jam</span></p></div></section>' +
    '<div class="guide-mode card"><div><h2>Sesuaikan energi minggu ini</h2><p>' +
    (g.mode === 'light'
      ? 'Dua checkpoint inti saja. Jadwal penuh tetap tersimpan; nggak ada kewajiban mengejar semuanya.'
      : 'Empat checkpoint kecil sebagai arah belajar, bukan seluruh jadwal 10–12 jam. Sisanya sesuai ritme lo.') +
    '</p></div><div class="guide-toggle" role="group" aria-label="Ritme minggu ini"><button data-action="guide-mode" data-id="light" aria-pressed="' +
    (g.mode === 'light') +
    '" class="' +
    (g.mode === 'light' ? 'selected' : '') +
    '">Minggu ringan</button><button data-action="guide-mode" data-id="normal" aria-pressed="' +
    (g.mode === 'normal') +
    '" class="' +
    (g.mode === 'normal' ? 'selected' : '') +
    '">Normal</button></div></div>' +
    '<section class="guide-focuses"><div class="guide-focus"><span>IELTS · Target 8.0</span><h3>' +
    esc(
      i < 0 && workspace.week < ROAD_START
        ? 'Pemanasan sebelum Januari'
        : w.focusIELTS || steps[0].name,
    ) +
    '</h3><p>Prioritaskan grammar dan listening; speaking tetap dirawat.</p></div><div class="guide-focus career"><span>Karier · Role fokus</span><h3>' +
    esc(r.name) +
    '</h3><p>Satu proyek, satu deliverable, satu langkah nyata.</p></div></section>' +
    '<div class="guide-section-title"><div><h2>Checklist minggu ini</h2><p>Centang setelah hasil kecilnya selesai. Ubah langkah jika kurang cocok.</p></div>' +
    action('Atur fokus', 'settings', 'link-button') +
    '</div>' +
    '<div class="guide-steps">' +
    visible.map((s) => guideStep(s, g)).join('') +
    '</div>' +
    '<div class="guide-finish"><h2>Ritme lebih penting daripada sempurna.</h2><p>Kalau hari ini cuma punya 15 menit, mulai dari satu bagian saja. Checkpoint ini tidak menambah jam aktual otomatis.</p><div class="row">' +
    action('Catat jam & refleksi', 'guide-detail', 'secondary') +
    action('Lihat roadmap lengkap', 'goroad', 'link-button') +
    action('Buat cadangan', 'backup', 'link-button') +
    '</div></div>' +
    '</div>'
  );
}

function renderGuideProjectFields(p) {
  return (
    '<div class="form-stack"><p>' +
    esc(p.problem) +
    '</p><p><strong>Stack:</strong> ' +
    esc(p.stack) +
    '</p><h3>Langkah kecil minggu ini</h3><p>' +
    esc(guidePlan().find((s) => s.id === 'career').desc) +
    '</p><details><summary>Deliverables lengkap & referensi</summary><ul>' +
    p.deliver.map((d) => '<li>' + esc(d) + '</li>').join('') +
    '</ul><div class="row">' +
    p.links.map(([l, u]) => linkOut(u, l)).join('') +
    '</div></details><p class="small muted">Buka tracker untuk menyimpan proyek dan mencatat bukti. Tidak perlu menyelesaikan seluruh brief minggu ini.</p></div>'
  );
}

function renderGuideActionFields(s) {
  return (
    '<div class="form-stack">' +
    field('Target kecil', 'name', s.name) +
    textField('Langkah konkret', 'desc', s.desc) +
    field('Estimasi waktu', 'time', s.time) +
    '<p class="small muted">Tautan latihan atau proyek tetap sama. Gunakan Atur fokus untuk mengubah role atau fokus IELTS.</p></div>'
  );
}

export { renderGuideActionFields, renderGuideProjectFields, weeklyTasks };
