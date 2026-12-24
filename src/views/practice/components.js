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
          .map(([label, p]) => '<p><strong>' + label + '</strong> ' + esc(p) + '</p>')
          .join('') +
        '</div>'
    : '';
}

function basicAudioControls(s, d) {
  return (
    '<div class="card section"><h2>Audio Listening</h2><p class="subtitle">Audio sintetis dari teks original melalui text-to-speech perangkat. Baca soal sebelum memutar. Untuk simulasi, putar sekali.</p><div class="row" style="margin-top:12px">' +
    action(d.plays ? 'Putar ulang audio' : 'Putar audio', 'paudio', 'primary') +
    action('Hentikan', 'pstop') +
    '<span id="audio-status" class="small muted">' +
    d.plays +
    ' kali diputar</span></div><p class="small muted" style="margin-top:10px">Jika suara perangkat tidak tersedia, gunakan audio resmi dari Referensi. Transkrip latihan muncul sesudah pengumpulan jawaban.</p></div>'
  );
}

export { basicAudioControls, passageHtml, practiceSummary };
