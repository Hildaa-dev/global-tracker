import { monthlyBandPanel } from './band-targets.js';
import { roadmapUI, workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { total } from '../../models/plan/dashboard.js';
import {
  ROAD_START,
  dayLeft,
  grammarUnits,
  monthKey,
  monthNames,
  monthScore,
  monthTargets,
  phases,
  roadDate,
  roadIndex,
  roadWeeks,
  roadmapState,
  skillTargets,
  trackerDefs,
} from '../../models/plan/roadmap.js';
import { skills } from '../../models/plan/scores.js';
import { monday, parseDate, range, today } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { esc } from '../shared/dom.js';
import {
  action,
  badge,
  bar,
  empty,
  field,
  head,
  numInput,
  sectionHead,
  selectField,
  textField,
} from '../shared/ui.js';

function roadHero() {
  const rem = dayLeft(),
    i = roadIndex(monday());
  return (
    '<div class="road-hero section"><div><div class="overline">IELTS ACADEMIC · JAN–OKT 2027</div><h2>Target overall 8.0</h2><p>' +
    (i < 0
      ? today() < ROAD_START
        ? 'Persiapan sebelum minggu pertama'
        : 'Roadmap 42 minggu'
      : 'Minggu ' + (i + 1) + ' dari 42 · ' + esc(roadWeeks[i][0])) +
    '</p><div class="row" style="margin-top:12px">' +
    (workspace.tab === 'roadmap' ? '' : action('Buka roadmap', 'goroad', 'primary')) +
    action('Ubah tanggal ujian', 'examdate') +
    '</div></div><div class="road-count"><strong>' +
    Math.max(0, rem) +
    '</strong><span>' +
    (rem < 0
      ? 'hari tersisa · tanggal target berlalu'
      : rem === 0
        ? 'Hari target ujian'
        : 'hari menuju target') +
    '</span><small>' +
    esc(
      parseDate(roadmapState().examDate).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    ) +
    ' · tanggal rencana</small></div></div>'
  );
}

function baselineCard() {
  return (
    '<div class="card section">' +
    sectionHead(
      'Baseline EF SET',
      '9 Oktober 2026 · hasil Reading dan Listening. Tidak dikonversi ke band IELTS.',
    ) +
    '<div class="road-baseline"><div class="baseline-total"><span>Overall</span><strong>43<small>/100</small></strong>' +
    badge('B1 Intermediate', 'teal') +
    '</div><div><label>Reading · B2</label><strong>52/100</strong>' +
    bar(52, 100) +
    '</div><div><label>Listening · A2</label><strong>34/100</strong>' +
    bar(34, 100, 'blue') +
    '</div><div><label>Writing & Speaking</label><strong>Belum diukur</strong><p class="small muted">Speaking terbiasa melalui kelas coding berbahasa Inggris; Writing perlu diagnostic grammar.</p></div></div></div>'
  );
}

function roadNav() {
  return (
    '<div class="road-nav" role="navigation" aria-label="Bagian roadmap">' +
    [
      ['plan', '42 minggu'],
      ['grammar', 'Grammar bootcamp'],
      ['errors', 'Error log'],
      ['writing', 'Writing feedback'],
      ['cambridge', 'Cambridge practice'],
      ['monthly', 'Assessment & grafik'],
    ]
      .map(
        ([id, label]) =>
          '<button class="' +
          (roadmapUI.roadView === id ? 'active' : '') +
          '" data-action="roadview" data-id="' +
          id +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div>'
  );
}

function roadmap() {
  return (
    head(
      'ROADMAP IELTS',
      'IELTS Academic · 2027',
      'Rencana 42 minggu dari 4 Januari sampai 24 Oktober. Target latihan bersifat aspiratif.',
    ) +
    roadHero() +
    roadNav() +
    (
      {
        plan: roadPlan,
        grammar: grammarPage,
        errors: errorPage,
        writing: writingPage,
        cambridge: cambridgePage,
        monthly: monthlyPage,
      }[roadmapUI.roadView] || roadPlan
    )()
  );
}

function roadPlan() {
  let i = roadIndex(workspace.week);
  if (i < 0) i = 0;
  const p =
      roadmapUI.phaseChoice === null
        ? phases.findIndex((x) => i >= x.start && i <= x.end)
        : roadmapUI.phaseChoice,
    phase = phases[p] || phases[0];
  return (
    baselineCard() +
    monthlyBandPanel() +
    '<div class="card section">' +
    sectionHead(
      'Jalur target per skill',
      'Contoh kombinasi untuk overall 8.0; sesuaikan dengan persyaratan universitas.',
    ) +
    '<div class="grid score-grid">' +
    skills
      .map(
        (s) =>
          '<div class="score-target"><label>' +
          s +
          '</label><strong>' +
          skillTargets[s].toFixed(1) +
          '</strong>' +
          bar(skillTargets[s], 9, s === 'Writing' ? '' : 'blue') +
          '</div>',
      )
      .join('') +
    '</div></div>' +
    '<div class="section">' +
    sectionHead('Fase belajar', 'Pilih fase untuk membuka kegiatan dan hasil yang diharapkan.') +
    '<div class="road-phase-grid">' +
    phases
      .map(
        (x, j) =>
          '<button data-action="roadphase" data-id="' +
          j +
          '" class="road-phase ' +
          (j === p ? 'active' : '') +
          '"><span>' +
          esc(x.date) +
          ' · Minggu ' +
          (x.start + 1) +
          '–' +
          (x.end + 1) +
          '</span><strong>' +
          esc(x.name) +
          '</strong><small>' +
          esc(x.goal) +
          '</small></button>',
      )
      .join('') +
    '</div></div>' +
    '<div class="card section">' +
    sectionHead(esc(phase.name), esc(phase.ratio)) +
    '<div class="road-week-list">' +
    roadWeeks
      .slice(phase.start, phase.end + 1)
      .map(([title, output], j) => {
        const idx = phase.start + j,
          k = roadDate(idx),
          w = workspace.state.weeks[k],
          done = w?.tasks?.filter((t) => t.done).length || 0;
        return (
          '<div class="road-week"><div class="road-week-n">' +
          (idx + 1) +
          '</div><div><span class="small muted">' +
          esc(range(k)) +
          '</span><h3>' +
          esc(title) +
          '</h3><p>' +
          esc(output) +
          '</p>' +
          (w
            ? '<small class="muted">' +
              done +
              '/' +
              w.tasks.length +
              ' kegiatan selesai · ' +
              fmt(total(w, null, 'actual')) +
              ' jam aktual</small>'
            : '') +
          '</div>' +
          action('Buka jadwal', 'roadweek', 'secondary', k) +
          '</div>'
        );
      })
      .join('') +
    '</div></div>' +
    scheduleCard() +
    monthlyChart()
  );
}

function scheduleCard() {
  const w = getWeek(),
    i = roadIndex(workspace.week);
  return (
    '<div class="card section">' +
    sectionHead(
      'Jadwal editable · ' + esc(range(workspace.week)),
      i >= 0
        ? esc(roadWeeks[i][0]) + ' — ' + esc(roadWeeks[i][1])
        : 'Alokasi waktu gabungan IELTS dan karier.',
      action('Atur alokasi', 'alloc', 'primary'),
    ) +
    '<div class="road-split"><div><label>Rencana IELTS</label><strong>' +
    fmt(total(w, 'IELTS', 'plan')) +
    ' jam</strong></div><div><label>Rencana karier</label><strong>' +
    fmt(total(w, 'Karier', 'plan')) +
    ' jam</strong></div><div><label>Target gabungan</label><strong>' +
    fmt(w.target) +
    ' jam</strong></div></div><p class="small muted">Target 10–12 jam/minggu. Ubah aktivitas atau jam secara individual di dashboard. Alokasi template tidak menghapus catatan.</p><div class="row" style="margin-top:12px">' +
    action('Buka rencana mingguan', 'roadhome') +
    action('Alokasi sesuai fase', 'roadtemplate') +
    '</div></div>'
  );
}

function grammarPage() {
  const g = roadmapState().grammar;
  return (
    '<div class="card section">' +
    sectionHead(
      'Bootcamp grammar · 8 minggu',
      'Mulai dari struktur kalimat hingga menghilangkan error berulang.',
    ) +
    '<div class="between"><strong>' +
    g.filter(Boolean).length +
    ' / 8 unit selesai</strong>' +
    badge('Jan–Feb 2027', 'teal') +
    '</div>' +
    bar(g.filter(Boolean).length, 8) +
    '<div class="road-week-list">' +
    grammarUnits
      .map(
        ([name, topic, output], i) =>
          '<div class="road-week"><input type="checkbox" class="check" aria-label="Selesai unit ' +
          (i + 1) +
          '" data-grammar="' +
          i +
          '" ' +
          (g[i] ? 'checked' : '') +
          '><div><span class="small muted">Minggu ' +
          (i + 1) +
          ' · ' +
          esc(range(roadDate(i))) +
          '</span><h3>' +
          esc(name) +
          '</h3><p>' +
          esc(topic) +
          '</p><p class="small"><strong>Latihan:</strong> ' +
          esc(output) +
          '</p></div>' +
          action('Jadwal', 'roadweek', 'secondary', roadDate(i)) +
          '</div>',
      )
      .join('') +
    '</div></div><div class="card section">' +
    sectionHead(
      'Bahan belajar',
      'English Grammar in Use (Raymond Murphy), level intermediate. Gunakan unit yang sesuai dengan error pribadi.',
    ) +
    '<p>Setelah belajar satu konsep, coba menulis kalimat baru, gunakan konsepnya di essay, dan catat kesalahan dalam error log.</p>' +
    action('Buka error log', 'roadview', 'secondary', 'errors') +
    '</div>'
  );
}

function trackerPage(type) {
  const def = trackerDefs[type],
    items = roadmapState()
      [type].slice()
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return (
    '<div class="card section">' +
    sectionHead(def.title, def.sub, action('+ ' + def.add, 'roadadd', 'primary', type)) +
    (items.length
      ? '<div class="road-records">' +
        items
          .map(
            (x) =>
              '<article class="road-record"><div class="between"><div><small class="muted">' +
              esc(x.date || '') +
              '</small><h3>' +
              esc(x[def.key]) +
              '</h3></div><div class="row">' +
              badge(
                x.status || 'Tersimpan',
                x.status === 'Selesai' ||
                  x.status === 'Lulus uji ulang' ||
                  x.status === 'Sudah direvisi'
                  ? 'teal'
                  : 'blue',
              ) +
              action('Edit', 'roadedit', 'secondary', type + '|' + x.id) +
              '</div></div><div class="road-record-fields">' +
              def.fields
                .filter(
                  ([k]) => !['date', def.key, 'status'].includes(k) && x[k] !== '' && x[k] != null,
                )
                .map(([k, l]) => '<div><label>' + esc(l) + '</label><p>' + esc(x[k]) + '</p></div>')
                .join('') +
              '</div></article>',
          )
          .join('') +
        '</div>'
      : empty(
          'Belum ada catatan',
          'Mulai dari satu latihan dan tambahkan feedback atau hasilnya.',
        )) +
    '</div>'
  );
}

const errorPage = () => trackerPage('errors'),
  writingPage = () => trackerPage('writing'),
  cambridgePage = () => trackerPage('cambridge');

function monthlyChart() {
  return (
    '<div class="card section">' +
    sectionHead(
      'Grafik aktual vs target',
      'Overall IELTS per bulan · target latihan aspiratif. Aktual hanya ditampilkan bila 4 band lengkap.',
    ) +
    '<div class="chart-legend"><span><i class="target-swatch"></i> Target</span><span><i class="actual-swatch"></i> Aktual</span><span class="muted small">Skala 0–9</span></div><div class="road-chart">' +
    monthNames
      .map((m, i) => {
        const t = monthTargets[i],
          a = monthScore(i);
        return (
          '<div class="chart-row"><strong>' +
          m.slice(0, 3) +
          '</strong><div class="chart-bars"><div class="chart-track"><div class="chart-target" style="width:' +
          (t ? (t / 9) * 100 : 0) +
          '%"></div><span>' +
          (t ? t.toFixed(1) : 'Diagnostic') +
          '</span></div><div class="chart-track"><div class="chart-actual" style="width:' +
          (a ? (a.score / 9) * 100 : 0) +
          '%"></div><span title="' +
          esc(a?.source || 'Belum ada data') +
          '">' +
          (a ? a.score.toFixed(1) : '—') +
          '</span></div></div></div>'
        );
      })
      .join('') +
    '</div><p class="small muted">Aktual memakai assessment bulanan lengkap, atau hasil minggu lengkap terakhir pada bulan itu. Tidak ada konversi otomatis dari EF SET.</p>' +
    (workspace.tab === 'roadmap' && roadmapUI.roadView === 'monthly'
      ? ''
      : action('Buka assessment', 'roadview', 'secondary', 'monthly')) +
    '</div>'
  );
}

function monthlyPage() {
  return (
    monthlyBandPanel() +
    monthlyChart() +
    '<div class="card section">' +
    sectionHead(
      'Monthly assessment & milestone',
      'Satu penilaian terukur per bulan untuk mendeteksi gap dan memperbarui prioritas.',
    ) +
    '<div class="road-week-list">' +
    monthNames
      .map((m, i) => {
        const k = monthKey(i),
          a = roadmapState().monthly[k],
          score = monthScore(i);
        return (
          '<div class="road-week"><div class="road-week-n">' +
          (i + 1) +
          '</div><div><h3>' +
          m +
          ' 2027</h3><p>Target ' +
          (monthTargets[i] === null ? 'diagnostic empat skill' : monthTargets[i].toFixed(1)) +
          ' · Aktual ' +
          (score ? score.score.toFixed(1) : 'belum diukur') +
          '</p>' +
          (a
            ? '<div class="small muted">' +
              skills.map((s) => s + ' ' + esc(a.scores?.[s] ?? '—')).join(' · ') +
              '</div><p>' +
              esc(a.notes || '') +
              '</p><p class="small">Prioritas: ' +
              esc(a.next || '—') +
              '</p>'
            : '') +
          '</div>' +
          action(a ? 'Edit' : 'Isi hasil', 'roadmonth', 'secondary', k) +
          '</div>'
        );
      })
      .join('') +
    '</div></div>'
  );
}

function renderTrackerModalInputs(def, item) {
  return def.fields
    .map(([k, l, t, opts]) =>
      t === 'textarea'
        ? textField(l, k, item[k] || '', '', 'span2')
        : t === 'select'
          ? selectField(l, k, opts, item[k] ?? opts[0])
          : t === 'band' || t === 'number'
            ? '<div class="field"><label for="f-' +
              k +
              '">' +
              esc(l) +
              '</label>' +
              numInput(k, item[k] ?? '', 0, t === 'band' ? 9 : 1440, t === 'band' ? 0.5 : 1) +
              '</div>'
            : field(l, k, item[k] ?? '', '', t),
    )
    .join('');
}

function renderTrackerModalFields(inputs) {
  return '<div class="form-grid">' + inputs + '</div>';
}

function renderMonthModalFields(item) {
  return (
    '<div class="form-grid">' +
    field('Tanggal penilaian', 'date', item.date, '', 'date') +
    field('Sumber penilaian / mock', 'source', item.source, 'Cambridge / tutor / diagnostic') +
    skills
      .map(
        (s) =>
          '<div class="field"><label for="f-' +
          s +
          '">' +
          s +
          ' (band)</label>' +
          numInput(s, item.scores?.[s] ?? '', 0, 9, 0.5) +
          '</div>',
      )
      .join('') +
    textField(
      'Evaluasi & feedback',
      'notes',
      item.notes,
      'Apa yang membaik dan menghambat?',
      'span2',
    ) +
    textField(
      'Prioritas bulan berikutnya',
      'next',
      item.next,
      'Dua kelemahan yang perlu diperbaiki',
      'span2',
    ) +
    '</div>'
  );
}

function renderAllocationModalFields(w, template, i, current) {
  return (
    '<div class="form-grid"><div class="field"><label for="f-hours">Target gabungan (jam)</label>' +
    numInput('hours', Math.min(12, Math.max(10, w.target)), 10, 12, 0.5) +
    '</div><div class="field"><label for="f-ielts">Jam IELTS</label>' +
    numInput(
      'ielts',
      Math.min(11, Math.max(1, template ? (i >= 35 ? 9 : 8) : current)),
      0,
      12,
      0.25,
    ) +
    '</div><div class="note span2">' +
    (template
      ? 'Template menambahkan kegiatan bila jadwal kosong. Jika sudah ada kegiatan, alokasi menyesuaikan jam rencana tanpa menghapus atau mengganti nama, jam aktual, dan status.'
      : 'Jam karier = target gabungan dikurangi jam IELTS. Durasi rencana tiap kategori disesuaikan secara proporsional; jam aktual dan status tetap.') +
    '</div></div>'
  );
}

function renderExamModalFields() {
  return (
    '<div class="form-stack">' +
    field('Tanggal ujian (Oktober 2027)', 'date', roadmapState().examDate, '', 'date') +
    '<p class="small muted">Tanggal awal 24 Oktober hanya placeholder perencanaan; sesuaikan setelah booking.</p></div>'
  );
}

export {
  baselineCard,
  renderAllocationModalFields,
  renderExamModalFields,
  renderMonthModalFields,
  renderTrackerModalFields,
  renderTrackerModalInputs,
  roadHero,
  roadmap,
  scheduleCard,
};
