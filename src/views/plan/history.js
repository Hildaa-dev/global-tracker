import { workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { total } from '../../models/plan/dashboard.js';
import { bandOverall, skills } from '../../models/plan/scores.js';
import { range } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { esc } from '../shared/dom.js';
import { action, empty, head, sectionHead } from '../shared/ui.js';

function scoreHistory() {
  const rows = Object.keys(workspace.state.weeks)
    .sort()
    .reverse()
    .filter((k) =>
      skills.some(
        (skill) =>
          workspace.state.weeks[k].scores[skill] !== '' &&
          workspace.state.weeks[k].scores[skill] != null,
      ),
    );
  return (
    '<div class="card table-card section">' +
    sectionHead(
      'Riwayat band latihan',
      'Bandingkan hasil setiap kemampuan. Skor ini bukan hasil IELTS resmi.',
    ) +
    (rows.length
      ? '<div class="table-wrap"><table><thead><tr><th>Minggu</th><th>Listening</th><th>Reading</th><th>Writing</th><th>Speaking</th><th>Overall</th></tr></thead><tbody>' +
        rows
          .map((k) => {
            const w = workspace.state.weeks[k],
              band = bandOverall(w);
            return (
              '<tr><td><strong>' +
              esc(range(k)) +
              '</strong><span class="sub">' +
              esc(w.level) +
              '</span></td>' +
              skills
                .map(
                  (skill) =>
                    '<td>' +
                    (w.scores[skill] === '' || w.scores[skill] == null
                      ? '—'
                      : Number(w.scores[skill]).toFixed(1)) +
                    '</td>',
                )
                .join('') +
              '<td><strong>' +
              (band === null ? '—' : band.toFixed(1)) +
              '</strong></td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>'
      : empty(
          'Belum ada skor tercatat',
          'Isi hasil asesmen di bagian kemampuan English untuk mulai membandingkan progres.',
        )) +
    '</div>'
  );
}

function history() {
  getWeek();
  return (
    head(
      'RIWAYAT & REFLEKSI',
      'Lihat perjalananmu',
      'Bandingkan minggu belajar dan buka kembali catatan sebelumnya.',
    ) +
    '<div class="card section">' +
    sectionHead(
      'Riwayat mingguan',
      'Minggu baru dalam roadmap mendapat rencana sesuai fase; jam aktual, skor dan latihan dimulai kosong.',
      action('Minggu ini', 'current'),
    ) +
    Object.keys(workspace.state.weeks)
      .sort()
      .reverse()
      .map((k) => {
        const x = workspace.state.weeks[k];
        const done = x.tasks.filter((t) => t.done).length;
        return (
          '<div class="history-item"><div><strong>' +
          esc(range(k)) +
          '</strong><small>' +
          esc(x.focusIELTS) +
          '</small></div><div><strong>' +
          fmt(total(x, null, 'actual')) +
          ' / ' +
          fmt(x.target) +
          ' jam</strong><small>Waktu belajar aktual</small></div><div><strong>' +
          done +
          ' / ' +
          x.tasks.length +
          ' kegiatan</strong><small>' +
          x.logs.length +
          ' log latihan</small></div>' +
          action('Buka', 'openweek', 'secondary', k) +
          '</div>'
        );
      })
      .join('') +
    '</div>' +
    review() +
    '<div class="card section">' +
    sectionHead('Cadangan data', 'Ekspor semua catatan atau pulihkan di browser/perangkat lain.') +
    '<div class="row">' +
    action('Ekspor JSON', 'export', 'primary') +
    action('Impor JSON', 'import') +
    '</div></div>'
  );
}

function review() {
  const w = getWeek();
  return (
    '<div class="card section">' +
    sectionHead(
      'Refleksi mingguan',
      'Catat apa yang berhasil, hambatan, dan langkah selanjutnya.',
    ) +
    '<div class="form-grid"><div class="field"><label for="win">Pencapaian & bukti</label><textarea id="win" data-week-field="win" placeholder="Modul, esai, skill, atau deliverable yang selesai…">' +
    esc(w.win) +
    '</textarea></div><div class="field"><label for="blocker">Hambatan & pembelajaran</label><textarea id="blocker" data-week-field="blocker" placeholder="Apa yang menghambat? Apa yang perlu diperbaiki?">' +
    esc(w.blocker) +
    '</textarea></div><div class="field"><label for="ieltsReview">Evaluasi IELTS</label><textarea id="ieltsReview" data-week-field="ieltsReview" placeholder="Error berulang, skor latihan, feedback dan perbaikan…">' +
    esc(w.ieltsReview) +
    '</textarea></div><div class="field"><label for="careerReview">Evaluasi karier</label><textarea id="careerReview" data-week-field="careerReview" placeholder="Skill gap yang ditutup, bukti proyek, lamaran dan langkah selanjutnya…">' +
    esc(w.careerReview) +
    '</textarea></div><div class="field span2"><label for="next">Prioritas minggu depan</label><textarea id="next" data-week-field="next" placeholder="Pilih 1–2 hasil paling penting…">' +
    esc(w.next) +
    '</textarea></div></div></div>'
  );
}

export { history, review, scoreHistory };
