import {
  parts,
  part,
  daily,
  progress,
  answer,
  stats,
  label,
  evaluation,
  screenDaily,
} from '../../models/studio/daily.js';
import { esc, row, options, meter } from './common.js';
export { dailyView, feedback, timeText };

const button = (key, text, value = '', active = false, disabled = false) =>
  `<button type="button" class="s-btn ${active ? 'main' : ''}" data-dd="${key}" data-value="${value}" ${disabled ? 'disabled' : ''}>${text}</button>`;
const timeText = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function catalog() {
  const count = parts.reduce((n, p, i) => n + Number(stats(i).done === p.lines.length), 0);
  return `<div><h2>IELTS Listening</h2><p>Latihan orisinal dengan suara sintetis. Topik mengikuti Cam 21. Rekaman resmi Cambridge tidak disertakan.</p></div>
 <div class="dd-find"><input type="search" id="ddSearch" placeholder="Cari topik atau test" aria-label="Cari latihan"><select id="ddLevel" aria-label="Level perkiraan">${options([['', 'Semua level'], 'B1', 'B2', 'C1'], '')}</select></div>
 <details id="ddBook"><summary>Cam 21 (2026) <small>${count} / ${parts.length} part selesai</small></summary>
 <div class="dd-list">${parts.map((p, i) => `<button type="button" data-dd="open" data-value="${i}" data-level="${p.level}"><strong>${label(i)}</strong><span>${esc(p.title)}</span><small>${p.level} · ${stats(i).done}/${p.lines.length} potongan benar</small></button>`).join('')}</div>
 <p id="ddEmpty" hidden>Tidak ada latihan yang cocok.</p></details>`;
}
function feedback() {
  const a = answer();
  if (!a.checked) return '';
  const { words, miss, extra, correct, score } = evaluation();
  const reveal = daily().immediate || a.reveal || correct;
  return `<strong>${correct ? 'Benar' : 'Belum tepat'} · ${score}%</strong>
 ${
   reveal
     ? `<p lang="en" class="dd-diff">${words.map((w, i) => (miss.includes(i) ? `<mark>${daily().full ? esc(w) : '•••'}</mark>` : esc(w))).join(' ')}</p>
 ${extra.length ? `<p>Cek kata tambahan atau ejaan <del>${esc(extra.join(' '))}</del></p>` : ''}
 ${!correct && miss.length ? '<small>Bagian bergaris perlu diperbaiki.</small>' : ''}`
     : button('reveal', 'Lihat koreksi')
 }`;
}
function exercise() {
  const p = progress(),
    a = answer(),
    s = daily(),
    len = part().lines.length;
  return `<div class="dd-head">${row(button('prev', '← Sebelumnya', '', false, p.index === 0), `<strong>${p.index + 1} / ${len}</strong>`, button('next', 'Lanjut →'))}<time id="ddTime">${timeText(p.seconds)}</time></div>
 <div class="dd-player">${button('play', '▶ Putar <kbd>Ctrl</kbd>', '', true)}<audio id="ddAudio" controls preload="metadata" aria-label="Audio penggalan"></audio><select id="ddSpeed" aria-label="Kecepatan">${options(
   [0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => [v, v + '×']),
   s.speed,
 )}</select></div>
 <label for="ddText">Ketik yang lo dengar</label>
 <textarea id="ddText" lang="en" rows="4" spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="off" maxlength="500" placeholder="Dengarkan, lalu ketik dalam bahasa Inggris…">${esc(a.text)}</textarea>
 <div class="dd-head">${row(button('check', 'Periksa <kbd>Enter</kbd>', '', true), button('retry', 'Coba lagi'))}${button('skip', 'Lewati <kbd>Esc</kbd>')}</div>
 <div id="ddFeedback" role="status">${feedback()}</div>
 ${row(
   ...[
     ['immediate', 'Tampilkan koreksi setelah diperiksa'],
     ['full', 'Tampilkan kata yang salah'],
   ].map(
     ([k, t]) =>
       `<label><input data-pref="${k}" type="checkbox" ${s[k] ? 'checked' : ''}> ${t}</label>`,
   ),
 )}
 <small>Shift + Enter untuk baris baru. Skor pertama dicatat saat potongan berhasil diselesaikan.</small>`;
}
function transcript() {
  return `<p>Pilih baris untuk kembali ke potongan itu.</p><div class="dd-script">${part()
    .lines.map((line, i) =>
      button(
        'jump',
        `${i + 1}. ${esc(line)} ${answer(i).done ? '✓' : answer(i).skipped ? '· Dilewati' : ''}`,
        i,
        i === progress().index,
      ),
    )
    .join('')}</div>`;
}
function session() {
  const id = daily().selected,
    p = part(),
    { done, skipped } = stats(id),
    missing = p.lines.findIndex((_, i) => !answer(i).done);
  const summary = `<h3>${done} benar · ${skipped} dilewati · ${p.lines.length - done - skipped} belum selesai</h3>${row(missing >= 0 ? button('jump', 'Lanjutkan yang belum selesai', missing, true) : button('jump', 'Ulangi dari awal', 0), id < parts.length - 1 ? button('open', 'Part berikutnya', id + 1) : button('home', 'Pilih latihan'))}`;
  return `<div class="dd-head">${button('home', '← Cam 21')}<small>${label(id)} · ${p.level} · ${done}/${p.lines.length} benar</small></div>
 <h2>${esc(p.title)}</h2>${meter(done, p.lines.length)}
 ${row(button('tab', 'Dictation', 0, !screenDaily.transcript), button('tab', 'Full transcript', 1, screenDaily.transcript))}
 ${screenDaily.transcript ? transcript() : screenDaily.summary ? summary : exercise()}
 <small>Latihan orisinal · <a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Referensi di Daily Dictation ↗</a></small>`;
}
function dailyView(tabs) {
  return `<section class="s-paper" id="dailyDesk">${tabs}${daily().selected === null ? catalog() : session()}</section>`;
}
