import { checkSentence } from '../../models/writing/feedback.js';
import { esc } from '../shared/dom.js';

function sentenceFeedback(d, i) {
  const line = d.lines[i].trim();
  if (!line)
    return (
      '<small>' +
      [
        'Mulai dengan siapa atau apa, lalu tambahkan kata kerja.',
        'Pertahankan ide pertama. Buka contoh pola kalau bingung.',
        'Perjelas kelompok, situasi, atau periode. Hindari angka yang lo karang.',
      ][i] +
      '</small>'
    );
  const notes = checkSentence(d, i);
  return notes.length
    ? '<div class="tips9"><strong>Coba revisi</strong><ul>' +
        notes.map((x) => '<li>' + esc(x) + '</li>').join('') +
        '</ul></div>'
    : '<div class="tips9 good9">Pola yang dicek tidak memunculkan peringatan. ' +
        [
          'Cek lagi apakah subjek dan tindakannya jelas.',
          'Baca ulang hubungan kedua klausa.',
          'Bandingkan dengan versi pertama. Apakah ide utamanya tetap sama?',
        ][i] +
        '</div>';
}

export { sentenceFeedback };
