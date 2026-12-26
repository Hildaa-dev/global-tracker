import { advice } from '../../models/practice/resources.js';
import { practiceAttempts, weakSkills } from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';
import { action, bar, sectionHead } from '../shared/ui.js';

function practiceSummary() {
  const stats = weakSkills(),
    attempts = practiceAttempts().length;
  const weak = stats.find((s) => s.ratio < 0.8);
  return (
    '<div class="card section practice-summary">' +
    sectionHead(
      'Latihan & rekomendasi',
      attempts
        ? attempts + ' percobaan tersimpan · hasil mini-test tidak dikonversi ke band IELTS.'
        : 'Uji kemampuan dengan soal original bertingkat Easy, Medium dan Hard.',
      action('Buka latihan', 'gopractice', 'primary'),
    ) +
    (stats.length
      ? '<div class="practice-score-strip">' +
        stats
          .map(
            (s) =>
              '<div><label>' +
              esc(s.skill) +
              '</label><strong>' +
              Math.round(s.ratio * 100) +
              '%</strong>' +
              bar(s.correct, s.total) +
              '<small>' +
              s.correct +
              '/' +
              s.total +
              ' benar</small></div>',
          )
          .join('') +
        '</div>'
      : '') +
    (weak
      ? '<div class="note" style="margin-top:12px"><strong>Prioritas berikutnya: ' +
        esc(weak.skill) +
        '</strong> · ' +
        esc(advice[weak.skill]) +
        '</div>'
      : stats.length
        ? '<p class="small muted">Belum ada kelemahan objektif di bawah 80% pada hasil terakhir; tambah latihan Hard dan feedback Writing/Speaking.</p>'
        : '') +
    '</div>'
  );
}

function passageHtml(s) {
  return s.passage
    ? '<div class="card passage"><h2>Bacaan</h2>' +
        s.passage
          .map(
            ([label, p]) =>
              '<div class="reading-row"><span>' + esc(label) + '</span><p>' + esc(p) + '</p></div>',
          )
          .join('') +
        '</div>'
    : '';
}

export { passageHtml, practiceSummary };
