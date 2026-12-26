import {
  cam,
  local,
  tracks,
  record,
  draft,
  range,
  completed,
  books,
  result,
} from '../../models/studio/cam.js';
import { row, esc, options, field } from './common.js';
const btn = (key, text, main = false, disabled = false) =>
  `<button type="button" class="s-btn ${main ? 'main' : ''}" data-cam="${key}" ${disabled ? 'disabled' : ''}>${text}</button>`;
function shelf() {
  return `<h2>Cambridge Listening</h2>
 <p>Pilih ZIP per buku atau MP3 hasil ekstrak. Audio tetap di tab ini. Setelah refresh, pilih lagi filenya untuk melanjutkan dari posisi tersimpan.</p>
 <label>Tambahkan audio <input type="file" id="camFiles" multiple accept=".zip,.mp3"></label>
 ${books
   .map(
     (
       b,
     ) => `<details ${b === local.book ? 'open' : ''}><summary>Cam ${b} <small>${[...local.files.keys()].filter((k) => k.startsWith('Cam' + b + '-')).length} / 16 tersedia di tab</small></summary>
 <div class="dd-list">${Array.from({ length: 16 }, (_, i) => {
   const t = 1 + Math.floor(i / 4),
     p = 1 + (i % 4),
     k = 'Cam' + b + '-T' + t + '-P' + p + '.mp3',
     track = tracks[k];
   return `<button type="button" data-cam="open" data-track="${k}" ${local.files.has(k) ? '' : 'disabled'}><strong>Test ${t} · Part ${p}</strong><small>${track ? completed(k) + '/' + track.cuts.length + ' benar' : 'Track 03 tidak tersedia'}</small></button>`;
 }).join('')}</div></details>`,
   )
   .join('')}`;
}
export function camFeedback() {
  const d = draft(),
    r = result(d);
  if (!d.checked || !r) return '';
  return `<strong>${r.ok ? 'Benar' : 'Cek lagi'} · ${r.score}%</strong><p>${esc(d.ref)}</p>${r.miss.length ? '<p>Terlewat atau berbeda · ' + esc(r.miss.join(' ')) + '</p>' : ''}${r.extra.length ? '<p>Kata tambahan · ' + esc(r.extra.join(' ')) + '</p>' : ''}`;
}
function practice() {
  const d = draft(),
    i = record().index,
    list = tracks[local.active].cuts;
  return `${row(btn('back', '← Koleksi'), '<strong>' + esc(local.active) + '</strong>')}
 <div class="dd-head">${row(
   btn('prev', '←', false, !i),
   `<select id="camIndex" aria-label="Potongan">${options(
     list.map((_, j) => [j, j + 1 + ' / ' + list.length + (record().drafts[j]?.done ? ' ✓' : '')]),
     i,
   )}</select>`,
   btn('next', '→', false, i === list.length - 1),
 )}<small>${range().join(' – ')} detik · jeda otomatis</small></div>
 <div class="dd-player">${btn('play', '▶ Putar <kbd>Ctrl</kbd>', true)}<audio controls id="camAudio"></audio><select aria-label="Kecepatan" id="camSpeed">${options(
   [0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => [v, v + '×']),
   cam().speed,
 )}</select></div>
 ${field('Ketik yang lo dengar', 'camText', d.text, 'Dengarkan lalu ketik…', 800)}
 ${row(btn('check', 'Periksa <kbd>Enter</kbd>', true), btn('next', 'Lewati <kbd>Esc</kbd>', false, i === list.length - 1))}
 <div id="ddFeedback" role="status">${camFeedback()}</div>
 <details id="camRef"><summary>Acuan jawaban ${d.ref ? '· tersedia' : '· belum ada'}</summary>
 <p>Isi dari audioscript atau minta Whisper menyalin potongan aktif. Hasil AI bisa keliru. Koreksi sebelum menilai.</p>
 ${btn('voice', 'Transkripsi AI · kirim potongan ke Cloudflare')}
 ${field('Teks acuan', 'camKey', d.ref, 'Tempel kalimat di sini', 800)}</details>`;
}
export function camView(tabs) {
  return `<section id="dailyDesk" class="s-paper" data-camdesk>${tabs}<small id="camStatus" role="status"></small>${local.active ? practice() : shelf()}</section>`;
}
