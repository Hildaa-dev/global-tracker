import { transcript } from '../../models/listening/transcripts.js';
import { studyUI } from '../../models/core/runtime.js';
import { learningState } from '../../models/learning/store.js';
import { compareTranscript, tokenize } from '../../models/listening/compare.js';
import { clips, playbackSpeed, selectedClip, workshop } from '../../models/listening/dictation.js';
import { learningButton, sectionCard } from '../learning/ui.js';
import { shOptions } from './playback.js';
import { $, esc } from '../shared/dom.js';
import { option } from '../shared/ui.js';

const setPlaybackStatus = (t) => {
  const el = $('#status9');
  if (el) el.textContent = t;
};

function audioPanel(s) {
  const rec = s === workshop;
  return (
    '<div class="nFocus"><label>' +
    (rec
      ? 'Suara rekaman AI<select id="take9">' +
        ['A · Suara 1', 'B · Suara 2', 'C · Suara 3']
          .map((x, i) => option(i, learningState().take || 0, x))
          .join('')
      : 'Suara bahasa Inggris di perangkat<select id="shVoice">' + shOptions()) +
    '</select></label>' +
    '<small>' +
    (rec
      ? 'Bandingkan tiga suara untuk pengumuman yang sama.'
      : 'Kualitas suara mengikuti perangkat. Kalau tersedia, coba suara berlabel Natural, Premium, atau Enhanced.') +
    '</small>' +
    '<b>Kecepatan</b><div class="row">' +
    [0.75, 1, 1.25, 1.5, 2]
      .map((n) => learningButton(n + '×', 'speed', n, playbackSpeed() === n))
      .join('') +
    '</div>' +
    '<div class="row">' +
    learningButton('Putar dari awal', 'play9', '', true) +
    learningButton('Jeda', 'pause') +
    learningButton('Lanjut', 'resume') +
    learningButton('Stop', 'stop') +
    '</div><small id="status9" role="status">Siap · ' +
    playbackSpeed() +
    '×</small></div>'
  );
}

function renderDictation() {
  const s = selectedClip();
  const d = learningState().drafts[studyUI.recordingId] || '',
    z = learningState().dict.find((z) => z.id === studyUI.recordingId && z.text === d);
  return (
    sectionCard(
      'Listening Dictation',
      `<label>Latihan · ${clips.length} pilihan<select id="nClip">${clips.map((c, i) => option(c.id, studyUI.recordingId, i + 1 + ' · ' + c.level + ' · ' + tokenize(c.audio).length + ' kata · ' + c.title)).join('')}</select></label>${audioPanel(s)}
 <label>Transkripsi lo<textarea id="nText" rows="6" maxlength="3800" placeholder="Ketik dalam bahasa Inggris…">${esc(d)}</textarea></label>
 <div class="row">${learningButton('Cek transkrip', 'check', '', true)}${learningButton('Coba lagi', 'clear')}</div><div id="nResult">${z ? dictationFeedback(s, z) : ''}</div>`,
    ) +
    sectionCard(
      'Riwayat dikte',
      learningState()
        .dict.slice(0, 20)
        .map(
          (v) =>
            '<details><summary>' +
            esc(v.date + ' · ' + v.title) +
            ' · ' +
            v.hits +
            '/' +
            v.n +
            ' kata</summary><p>' +
            esc(v.text) +
            '</p></details>',
        )
        .join('') || '<p>Hasil pertama lo akan muncul di sini.</p>',
    )
  );
}

function dictationFeedback(s, z) {
  const a = compareTranscript(s.audio, z.text),
    x = tokenize(s.audio);
  return (
    '<div class="gt-script"><strong>Naskah Global Track</strong><p lang="en">' +
    esc(s.audio) +
    '</p><strong>Terjemahan Indonesia</strong><p>' +
    esc(transcript(s.id)?.id) +
    '</p></div>' +
    '<h3>' +
    a.hits +
    '/' +
    a.n +
    ' kata sesuai urutan</h3><p>Huruf besar dan tanda baca luar diabaikan. Angka dan ejaan kata dibandingkan secara literal.</p><p>' +
    x.map((w, i) => (a.miss.includes(i) ? '<mark>' + esc(w) + '</mark>' : esc(w))).join(' ') +
    '</p><p>Kata ekstra · ' +
    esc(a.extra.join(', ') || 'tidak ada') +
    '</p><p>' +
    (a.miss.length
      ? 'Kuning berarti terlewat atau berbeda. Putar ulang dan cek bunyi akhir serta ejaan. Pilih kata untuk disimpan.'
      : 'Semua kata target tertangkap. Coba tirukan intonasinya.') +
    '</p><div class="row">' +
    [...new Set(a.miss.map((i) => x[i]))].map((w) => learningButton(w, 'from', w)).join('') +
    '</div>'
  );
}

export { renderDictation, setPlaybackStatus };
