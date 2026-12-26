import { workspace } from '../../models/core/runtime.js';
import { dailyStore, dailyStreak, dailyWeekMs } from '../../models/daily/log.js';
import { bandOverall, skills } from '../../models/plan/scores.js';
import {
  adaptiveId,
  adaptivePct,
  dailyFocus,
  skillProgress,
} from '../../models/practice/adaptive.js';
import { practiceState } from '../../models/practice/resources.js';
import { monday } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { shMission } from '../scholarships/hub.js';
import { esc } from '../shared/dom.js';
import { action, bar } from '../shared/ui.js';
import { passageHtml } from './components.js';
import { explainAnswer } from './explanations.js';
import { lessonSuggestions } from './lessons.js';

const adaptiveBtn = (label, a, r, style = 'secondary') =>
  action(label, 'g7' + a, style, encodeURIComponent(r.k));

function adaptiveCompare(r) {
  const b = r.base,
    l = r.last,
    delta = r.score - adaptivePct(b);
  return (
    '<strong>' +
    esc(r.title) +
    '</strong><div class="small muted">' +
    esc(r.s.skill + ' · ' + r.s.level + ' · ' + r.status) +
    '</div><p>Awal ' +
    b.hits +
    '/' +
    b.n +
    ' (' +
    adaptivePct(b) +
    '%)' +
    (b === l
      ? ' · belum ada pembanding'
      : ' · Terbaru ' +
        l.hits +
        '/' +
        l.n +
        ' (' +
        r.score +
        '%) · ' +
        (delta > 0 ? '+' : '') +
        delta +
        ' poin persentase') +
    '</p>' +
    bar(r.score, 100) +
    '<p class="small muted">' +
    (r.next
      ? (r.due ? 'Jatuh tempo · ' : 'Review · ') + r.next
      : r.t.start
        ? 'Siklus selesai'
        : 'Pelajari materi untuk memulai jadwal') +
    ' · ' +
    r.miss +
    ' salah di tes reguler</p><div class="row">' +
    adaptiveBtn('Materi', 'learn', r) +
    adaptiveBtn(r.t.start ? 'Tes ulang' : 'Coba tes', 'test', r, 'primary') +
    '</div>'
  );
}

function adaptiveStats(rows) {
  const logs = Object.entries(practiceState().weeklyMocks || {})
    .filter(([, m]) => m.status === 'Selesai')
    .sort()
    .reverse();
  const scores = Object.keys(workspace.state.weeks)
    .sort()
    .reverse()
    .map((k) => [k, workspace.state.weeks[k]])
    .filter(([, w]) => bandOverall(w) != null);
  const count = Object.values(dailyStore().days).reduce((a, d) => a + (d.sessions?.length || 0), 0);
  return (
    '<details class="g7stats"><summary>Progres skill & target IELTS 8.0</summary><p>' +
    count +
    ' catatan sesi · ' +
    dailyStreak().current +
    ' hari beruntun · ' +
    rows.filter((r) => r.master).length +
    '/' +
    rows.length +
    ' topik per level dikuasai</p><p class="small muted">Dikuasai setelah ≥90% pada tiga tes di hari berbeda dengan minimal tiga soal baru per tes, termasuk tes retensi setelah tujuh hari. Sampel kecil masih bisa berubah.</p><div class="gt72-grid">' +
    rows
      .map(
        (r) =>
          '<div class="gt-coach-item review-item">' +
          adaptiveCompare(r) +
          (!r.t.runs.length
            ? '<span class="gt72-empty">Belum ada tes ulang</span>'
            : '<details><summary>Riwayat · ' +
              r.t.runs.length +
              ' tes ulang</summary>' +
              r.t.runs
                .map(
                  (z) =>
                    '<p>' +
                    z.date +
                    ' · ' +
                    z.total +
                    '/' +
                    z.count +
                    ' benar · ' +
                    z.n +
                    ' baru ' +
                    (z.retention ? ' · retensi' : '') +
                    '</p>',
                )
                .join('') +
              '</details>') +
          '</div>',
      )
      .join('') +
    '</div><h3>Mock dua mingguan</h3>' +
    logs
      .slice(0, 8)
      .map(
        ([k, m]) =>
          '<p>' +
          esc(m.date || k) +
          ' · ' +
          esc(['l', 'r', 'w', 's'].map((x) => x.toUpperCase() + ' ' + (m[x] || '—')).join(' · ')) +
          '</p>',
      )
      .join('') +
    '<h3>Band latihan mingguan</h3>' +
    (scores
      .slice(0, 6)
      .map(
        ([k, w]) =>
          '<p>' +
          k +
          ' · ' +
          skills.map((s) => s[0] + ' ' + esc(w.scores[s])).join(' · ') +
          ' · Overall ' +
          bandOverall(w).toFixed(1) +
          ' · Sisa ' +
          Math.max(0, 8 - bandOverall(w)).toFixed(1) +
          '</p>',
      )
      .join('') ||
      '<p>Isi keempat band mingguan untuk melihat jarak ke target. Akurasi latihan tidak dikonversi ke band.</p>') +
    action('Catat mock test', 'gt-mock-open') +
    '</details>'
  );
}

function adaptiveHome() {
  const { rows, day, m, focus } = dailyFocus();

  const task = (k, title, mins, button) =>
    '<div class="g7task">' +
    action(
      day.done[k] ? '✓ Selesai' : 'Tandai',
      'g7done',
      day.done[k] ? 'primary' : 'secondary',
      k,
    ) +
    '<div>' +
    esc(title) +
    '<small>' +
    mins +
    ' menit</small></div>' +
    button +
    '</div>';
  const launch = (skill) => action('Buka', 'g7skill', 'secondary', skill);
  const times = [
    [5, 5, 5, 0],
    [10, 10, 15, 10],
    [15, 25, 25, 25],
  ][m];
  const key = focus ? encodeURIComponent(focus.k) : 'awal';
  return (
    '<section class="card section g7home"><div class="between"><h2>Fokus hari ini </h2><strong>' +
    (times.reduce((a, b) => a + b, 0) + [5, 15, 30][m]) +
    ' menit</strong></div><div class="row">' +
    ['Ringan', 'Normal', 'Intensif']
      .map((x, i) => action(x, 'g7mode', i === m ? 'primary' : 'secondary', String(i)))
      .join('') +
    '</div>' +
    (focus
      ? '<p>' +
        esc(focus.title) +
        ' · ' +
        esc(focus.s.level) +
        (focus.due ? ' · waktunya review' : '') +
        '</p>'
      : '<p>Mulai tes pertama untuk menentukan fokus pribadi.</p>') +
    shMission(m) +
    task(
      'learn' + key,
      focus ? 'Pelajari kesalahan' : 'Review grammar',
      times[0],
      focus ? adaptiveBtn('Materi', 'learn', focus) : action('Materi', 'goresources'),
    ) +
    task(
      'test' + key,
      focus ? 'Tes ulang terarah' : 'Tes diagnostik Grammar',
      times[1],
      focus ? adaptiveBtn('Mulai', 'test', focus) : launch('Grammar'),
    ) +
    task('listen', 'Listening · catat tiga detail', times[2], launch('Listening')) +
    (m ? task('write', 'Writing · revisi satu paragraf', times[3], launch('Writing')) : '') +
    '<p class="small muted">Minggu ini ' +
    fmt(dailyWeekMs() / 3600000) +
    ' / ' +
    (workspace.state.weeks[monday()]?.target || 11) +
    ' jam · ' +
    rows.filter((r) => r.due).length +
    ' review jatuh tempo</p>' +
    adaptiveStats(rows) +
    '</section>'
  );
}

function priority(a, s) {
  const keys = new Set(
    (a.details || []).flatMap((d, i) =>
      d.correct === false && s.questions?.[i] ? [adaptiveId(s, s.questions[i])] : [],
    ),
  );
  const r = skillProgress().find((r) => keys.has(r.k));
  return (
    (r
      ? '<div class="card section"><h2>Ukur lagi setelah belajar</h2>' +
        adaptiveCompare(r) +
        '</div>'
      : '') + lessonSuggestions(a, s)
  );
}

function renderAdaptiveQuizContent(qs) {
  return qs
    .map(
      ({ s, q, i: originalIndex }, i) =>
        '<fieldset class="question repeat-question"><legend>' +
        (i + 1) +
        '. ' +
        esc(q.prompt) +
        '</legend>' +
        (s.passage
          ? passageHtml(s)
          : s.audio
            ? '<div class="question-audio"><button type="button" class="secondary" data-action="g7clip" data-id="' +
              esc(JSON.stringify([s.id, originalIndex])) +
              '">▶ Putar</button><button type="button" class="secondary" data-action="g7stop">Stop</button></div>'
            : '') +
        (q.options
          ? q.options
              .map(
                (o) =>
                  '<label class="g7choice"><input type="radio" name="v' +
                  i +
                  '" value="' +
                  esc(o) +
                  '"> ' +
                  esc(o) +
                  '</label>',
              )
              .join('')
          : '<input name="v' + i + '" aria-label="Jawaban ' + (i + 1) + '">') +
        '</fieldset>',
    )
    .join('');
}

function renderAdaptiveQuizFields(n, count, qs, body) {
  return (
    '<p>' +
    n +
    ' soal baru · ' +
    (count - n) +
    ' pengulangan' +
    (qs.length > count ? ' · 1 selingan' : '') +
    '. Hanya soal baru topik utama masuk perbandingan.</p>' +
    body
  );
}

function renderAdaptiveReview(qs, ok, d) {
  return qs
    .map(
      ({ s, q, i }, j) =>
        '<div class="gt-coach-item review-item"><strong>' +
        (ok[j] ? '✓ ' : '✗ ') +
        esc(q.prompt) +
        '</strong><p>Lo memilih ' +
        esc(d['v' + j]) +
        ' · Kunci ' +
        esc(q.answer.join(' / ')) +
        '</p>' +
        explainAnswer({}, s, q, i, {
          answer: d['v' + j],
          correct: ok[j],
        }) +
        '</div>',
    )
    .join('');
}

function renderAdaptiveResults(total, count, n, hits, result, review) {
  return (
    '<p>' +
    total +
    '/' +
    count +
    ' benar · ' +
    (n ? hits + '/' + n + ' soal baru' : 'Semua soal pengulangan. Skor pembanding tetap.') +
    '</p>' +
    adaptiveCompare(result) +
    '<p>' +
    (total / count < 0.8
      ? 'Ulangi konsep yang salah dan buat tiga contoh sendiri.'
      : 'Coba terapkan pola ini tanpa melihat catatan.') +
    '</p>' +
    review
  );
}

function renderLessonModalBanner(s, q) {
  return (
    '<div class="row">' +
    action(
      'Sudah belajar · jadwalkan review',
      'g7studied',
      'primary',
      encodeURIComponent(adaptiveId(s, q)),
    ) +
    '</div>'
  );
}

export {
  adaptiveCompare,
  adaptiveHome,
  priority,
  renderAdaptiveQuizContent,
  renderAdaptiveReview,
  renderAdaptiveQuizFields,
  renderAdaptiveResults,
  renderLessonModalBanner,
};
