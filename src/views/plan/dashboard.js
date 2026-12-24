import { workspace } from '../../models/core/runtime.js';
import { checks, getWeek } from '../../models/core/store.js';
import { latestScore, total } from '../../models/plan/dashboard.js';
import { skillTargets } from '../../models/plan/roadmap.js';
import { bandOverall, skills } from '../../models/plan/scores.js';
import { monday } from '../../models/shared/date.js';
import { fmt, n } from '../../models/shared/values.js';
import { pct, roleBy } from '../../models/shared/ui.js';
import { practiceSummary } from '../practice/components.js';
import { esc } from '../shared/dom.js';
import { action, badge, bar, empty, head, priorityBadge, sectionHead } from '../shared/ui.js';
import { review, scoreHistory } from './history.js';
import { baselineCard, roadHero, scheduleCard } from './roadmap.js';

function taskTable(cat) {
  const w = getWeek(),
    tasks = w.tasks.filter((t) => !cat || t.category === cat);
  return (
    '<div class="card table-card task-table section">' +
    sectionHead(
      cat ? 'Rencana belajar ' + cat : 'Rencana kegiatan',
      'Tandai selesai dan isi durasi aktual tiap sesi.',
      action('+ Kegiatan', 'addtask', 'primary', cat || ''),
    ) +
    (tasks.length
      ? '<div class="table-wrap"><table><thead><tr><th aria-label="Selesai"></th><th>Kegiatan</th><th>Prioritas</th><th>Rencana (j)</th><th>Aktual (j)</th><th></th></tr></thead><tbody>' +
        tasks
          .map(
            (t) =>
              '<tr><td class="checkbox-cell"><input class="check" type="checkbox" aria-label="Tandai ' +
              esc(t.title) +
              ' selesai" data-task-done="' +
              esc(t.id) +
              '" ' +
              (t.done ? 'checked' : '') +
              '></td><td><strong style="' +
              (t.done ? 'text-decoration:line-through;color:#839794' : '') +
              '">' +
              esc(t.title) +
              '</strong><span class="sub">' +
              esc(t.category) +
              '</span></td><td>' +
              priorityBadge(t.priority) +
              '</td><td>' +
              fmt(n(t.plan)) +
              ' j</td><td><input class="task-in" aria-label="Jam aktual ' +
              esc(t.title) +
              '" type="number" min="0" max="168" step=".25" value="' +
              esc(t.actual) +
              '" data-task-actual="' +
              esc(t.id) +
              '"></td><td><button class="edit-btn" data-action="edittask" data-id="' +
              esc(t.id) +
              '">Edit</button></td></tr>',
          )
          .join('') +
        '</tbody></table></div>'
      : empty('Belum ada kegiatan', 'Tambahkan kegiatan sesuai prioritas minggu ini.')) +
    '</div>'
  );
}

function dashboard() {
  const w = getWeek(),
    actual = total(w, null, 'actual'),
    planned = total(w, null, 'plan'),
    done = w.tasks.filter((t) => t.done).length,
    band = bandOverall(w),
    r = roleBy(w.focusRole),
    readiness = r.readiness.filter(Boolean).length;
  return (
    head(
      'DASHBOARD MINGGUAN',
      'Rencana mingguan',
      'Jaga ritme belajar. Fokus pada progres yang bisa dibuktikan.',
    ) +
    roadHero() +
    '<div class="between section-head"><div class="row">' +
    (workspace.week === monday()
      ? badge('Minggu berjalan', 'teal')
      : action('Kembali ke minggu ini', 'current')) +
    '<span class="muted small">' +
    w.tasks.length +
    ' kegiatan direncanakan</span></div><div class="row">' +
    action('Edit target & fokus', 'settings') +
    action('Cadangan data', 'backup', 'secondary mobile-only') +
    '</div></div>' +
    '<div class="grid metrics"><div class="card metric"><div class="label">Waktu belajar aktual</div><div class="value">' +
    fmt(actual) +
    ' <span>/ ' +
    fmt(w.target) +
    ' jam</span></div>' +
    bar(actual, w.target) +
    '<small>' +
    fmt(planned) +
    ' jam rencana · ' +
    (planned > w.target
      ? 'melebihi target'
      : fmt(Math.max(0, w.target - planned)) + ' jam ruang tersisa') +
    '</small></div>' +
    '<div class="card metric"><div class="label">Kegiatan selesai</div><div class="value">' +
    done +
    ' <span>/ ' +
    w.tasks.length +
    '</span></div>' +
    bar(done, w.tasks.length) +
    '<small>' +
    pct(done, w.tasks.length) +
    '% selesai minggu ini</small></div>' +
    '<div class="card metric"><div class="label">Band latihan minggu ini</div><div class="value">' +
    (band === null ? '—' : band.toFixed(1)) +
    ' <span>/ 8.0</span></div>' +
    bar(band ?? 0, 8, 'blue') +
    '<small>' +
    (band === null ? 'Isi skor 4 kemampuan terlebih dahulu' : 'Estimasi dari skor latihan') +
    '</small></div>' +
    '<div class="card metric"><div class="label">Kesiapan role fokus saat ini</div><div class="value">' +
    pct(readiness, checks.length) +
    '<span>%</span></div>' +
    bar(readiness, checks.length, 'blue') +
    '<small>' +
    readiness +
    ' dari ' +
    checks.length +
    ' indikator siap</small></div></div>' +
    '<div class="grid focus-grid"><div class="card focus-card ielts"><div class="focus-title"><span class="mark">Aa</span> IELTS & ENGLISH</div><h2>' +
    esc(w.focusIELTS || 'Tentukan fokus IELTS') +
    '</h2><p>' +
    esc(w.level) +
    ' → target IELTS 8.0</p><div class="between"><span class="small"><strong>' +
    fmt(total(w, 'IELTS', 'actual')) +
    ' / ' +
    fmt(total(w, 'IELTS', 'plan')) +
    ' jam</strong></span>' +
    action('Buka IELTS', 'goielts', 'link-button') +
    '</div></div><div class="card focus-card career"><div class="focus-title"><span class="mark">▣</span> KARIER INTERNASIONAL</div><h2>' +
    esc(r.name) +
    '</h2><p>' +
    esc(r.next || 'Tentukan hasil yang ingin dicapai minggu ini.') +
    '</p><div class="between"><span class="small"><strong>' +
    fmt(total(w, 'Karier', 'actual')) +
    ' / ' +
    fmt(total(w, 'Karier', 'plan')) +
    ' jam</strong></span>' +
    action('Buka karier', 'gocareer', 'link-button') +
    '</div></div></div>' +
    practiceSummary() +
    scheduleCard() +
    taskTable() +
    review()
  );
}

function ielts() {
  const w = getWeek(),
    overall = bandOverall(w);
  const logRows = w.logs.slice().sort((a, b) => b.date.localeCompare(a.date));
  return (
    head(
      'IELTS & ENGLISH',
      'Jalan menuju band 8.0',
      'Mulai dari ' + esc(w.level) + ' · latihan terarah, feedback, lalu revisi.',
    ) +
    baselineCard() +
    '<div class="card section between"><div><h2>Roadmap & tracker khusus</h2><p class="subtitle">Grammar, writing feedback, Cambridge dan assessment bulanan.</p></div>' +
    action('Buka roadmap', 'goroad', 'primary') +
    '</div>' +
    '<div class="card section between"><div><h2>Fokus minggu ini</h2><p class="subtitle">' +
    esc(w.focusIELTS) +
    '</p></div>' +
    action('Ubah fokus', 'settings') +
    '</div>' +
    sectionHead(
      'Kemampuan English',
      'Isi hasil latihan aktual (band 0–9, kelipatan 0,5). EF SET bukan skor IELTS otomatis.',
    ) +
    '<div class="grid score-grid">' +
    skills
      .map((s) => {
        const recent = latestScore(s);
        return (
          '<div class="card score-card ' +
          (s === 'Writing' ? 'writing' : '') +
          '"><div class="between"><strong>' +
          s +
          '</strong>' +
          (s === 'Writing' ? badge('Fokus', 'teal') : '') +
          '</div><input type="number" min="0" max="9" step=".5" placeholder="—" aria-label="Band ' +
          s +
          ' minggu ini" data-score="' +
          s +
          '" value="' +
          esc(w.scores[s]) +
          '">' +
          bar(
            w.scores[s] === '' ? 0 : n(w.scores[s]),
            skillTargets[s],
            s === 'Writing' ? '' : 'blue',
          ) +
          '<span class="small muted">Target ' +
          skillTargets[s].toFixed(1) +
          (recent && recent.week !== workspace.week ? ' · Terakhir ' + recent.val.toFixed(1) : '') +
          '</span></div>'
        );
      })
      .join('') +
    '</div>' +
    '<div class="card section between"><div><strong>Estimasi overall latihan</strong><p class="small muted">Rata-rata empat skor minggu ini, dibulatkan ke 0,5 terdekat; bukan hasil tes resmi.</p></div><div class="value" style="font-size:28px;font-weight:750">' +
    (overall === null ? 'Belum lengkap' : overall.toFixed(1)) +
    '</div></div>' +
    '<div class="grid focus-grid"><div class="card"><div class="between"><h2>Writing practice</h2>' +
    badge('Prioritas', 'teal') +
    '</div><p class="subtitle">Kerjakan Task 1 atau Task 2, evaluasi, revisi dan bandingkan.</p><div class="note" style="margin-top:13px">Tinjau pemenuhan tugas, koherensi, kosakata, serta variasi dan akurasi tata bahasa. Catat satu perbaikan konkret sebelum mengulang esai.</div><div style="margin-top:14px">' +
    action('+ Catat Writing', 'newlog', 'primary', 'Writing Task 2') +
    '</div></div>' +
    '<div class="card"><div class="between"><h2>Grammar practice</h2>' +
    badge('Prioritas', 'teal') +
    '</div><p class="subtitle">Temukan kesalahan yang berulang lalu latih penerapannya.</p><div class="note" style="margin-top:13px">Catat kalimat salah, versi koreksi, aturan grammar, dan buat kalimat baru. Uji ulang setelah beberapa hari.</div><div style="margin-top:14px">' +
    action('+ Catat Grammar', 'newlog', 'primary', 'Grammar') +
    '</div></div></div>' +
    practiceSummary() +
    scoreHistory() +
    taskTable('IELTS') +
    '<div class="card section">' +
    sectionHead(
      'Log latihan & feedback',
      'Durasi log bersifat informasional. Isi jam aktual pada rencana kegiatan agar tidak dihitung dua kali.',
      action('+ Latihan', 'newlog', 'primary'),
    ) +
    (logRows.length
      ? '<div class="grid" style="gap:12px">' +
        logRows
          .map(
            (l) =>
              '<div class="card" style="box-shadow:none;padding:16px"><div class="between"><div><strong>' +
              esc(l.title) +
              '</strong><div class="small muted">' +
              esc(l.date) +
              ' · ' +
              esc(l.type) +
              ' · ' +
              fmt(n(l.minutes)) +
              ' menit</div></div><div class="row">' +
              (l.score !== '' && l.score != null
                ? badge('Band ' + Number(l.score).toFixed(1), 'blue')
                : '') +
              action('Edit', 'editlog', 'secondary', l.id) +
              '</div></div>' +
              ['result', 'feedback', 'next']
                .map((k, i) =>
                  l[k]
                    ? '<div style="margin-top:11px"><label>' +
                      ['Hasil / jawaban', 'Feedback / error log', 'Perbaikan selanjutnya'][i] +
                      '</label><p class="small" style="white-space:pre-wrap;overflow-wrap:anywhere">' +
                      esc(l[k]) +
                      '</p></div>'
                    : '',
                )
                .join('') +
              '</div>',
          )
          .join('') +
        '</div>'
      : empty(
          'Belum ada hasil latihan',
          'Tambah satu latihan Writing atau Grammar untuk mulai membangun bukti progres.',
        )) +
    '</div>'
  );
}

export { dashboard, ielts, taskTable };
