import { isLegacy } from '../../models/practice/bank.js';
import { practiceState } from '../../models/practice/resources.js';
import { getSet } from '../../models/practice/session.js';
import { practicePlanAndSets } from '../plan/training.js';
import { esc } from '../shared/dom.js';
import { action } from '../shared/ui.js';
import { basicAudioControls } from './components.js';

function legacyDrafts() {
  const ds = Object.keys(practiceState().drafts || {})
    .map(getSet)
    .filter((s) => s && isLegacy(s));
  if (!ds.length) return '';
  return (
    '<div class="card section"><h2>Draft versi lama</h2><p class="subtitle">Jumlah soal awal dipertahankan agar jawaban dan anotasi lama tidak berubah.</p><div class="row">' +
    ds
      .map((s) =>
        action(esc(s.title) + ' (' + s.questions.length + ' soal)', 'pstart', 'secondary', s.id),
      )
      .join('') +
    '</div></div>'
  );
}

function practiceWithDrafts() {
  return legacyDrafts() + practicePlanAndSets();
}

function recordingControls(s, d) {
  if (!s.recordings) return basicAudioControls(s, d);
  return (
    '<div class="card section"><h2>Audio Listening · 20 soal</h2><p class="subtitle">Baca kelompok soal, lalu putar recording yang sesuai. Audio original sintetis dari perangkat; gunakan audio resmi saat full mock.</p><div class="gt42-plan-grid">' +
    s.recordings
      .map(
        (r, i) =>
          '<div class="gt42-plan-item"><strong>Recording ' +
          (i + 1) +
          '</strong><small>Soal ' +
          r.start +
          '–' +
          r.end +
          ' · ' +
          esc(r.title) +
          '</small>' +
          action('Putar recording ' + (i + 1), 'gt20-audio', 'primary', String(i)) +
          '</div>',
      )
      .join('') +
    '</div><div class="row" style="margin-top:12px">' +
    action('Hentikan audio', 'pstop') +
    '<span id="audio-status" class="small muted">' +
    Number(d.plays || 0) +
    ' kali diputar</span></div></div>'
  );
}

export { practiceWithDrafts, recordingControls };
