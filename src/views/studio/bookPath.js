import { books, path, entry, notebook, countWords } from '../../models/studio/bookPath.js';
import { esc, button, row, field, meter } from './common.js';
export function bookPath() {
  const { index, entries } = notebook(),
    rec = entry();
  const [book, name, read, task, sample, check, min] = path[index],
    [title, url] = books[book];
  const done = path.filter((_, i) => entries[i]?.done).length;
  return `<section class="s-info book-path"><strong>Writing dari nol · ${done}/8 tahap selesai</strong>
 <p>Baca satu contoh di buku, tutup bukunya, lalu tulis versi lo. Kalau sudah bisa membuat tiga kalimat utuh, mulai di tahap 3.</p>
 ${meter(done, 8)}
 <label>Tahap belajar<select id="bookIndex">${path.map(([, label], i) => '<option value="' + i + '" ' + (i === index ? 'selected' : '') + '>' + (entries[i]?.done ? '✓ ' : '') + (i + 1) + '. ' + label + '</option>').join('')}</select></label>
 <h3>${name}</h3><a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>
 <p>${read}</p><label>Unit atau halaman buku (opsional)<input id="bookPage" maxlength="80" value="${esc(rec.page)}" placeholder="Misalnya Unit 2, halaman 18"></label>
 <p><b>Latihan</b> · ${task}</p>
 ${field('Draf bahasa Inggris', 'bookDraft', rec.draft, 'Tulis di sini…', 7000)}
 <small id="bookCount">${countWords(rec.draft)} / ${min} kata minimum</small>
 <details><summary>${index < 6 ? 'Bandingkan dengan contoh' : 'Lihat kerangka'}</summary><p>${sample}</p></details>
 <p>Cek mandiri · ${check}</p>
 ${row(button(rec.done ? 'Batalkan tanda selesai' : 'Sudah gue cek', 'bookDone', '', 'main'), index < 7 ? button('Tahap berikutnya →', 'bookNext') : '')}
 <details><summary>Rak buku · 5 referensi</summary>${books.map(([t, u]) => '<p><a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + ' ↗</a></p>').join('')}<small>Tautan informasi buku. Urutan dan latihan ini disusun untuk Global Track. Sesuaikan halaman dengan edisi lo.</small></details>
 <small>Draf disimpan di perangkat. Jumlah kata tidak menilai grammar atau band.</small></section><h3>Latihan terjemahan</h3>`;
}
