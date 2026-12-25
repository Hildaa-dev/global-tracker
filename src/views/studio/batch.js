import { screen, studio } from '../../models/studio/state.js';
import { remaining, groups } from '../../models/studio/batch.js';
import { library } from '../../models/vocabulary/catalog.js';
import { button, goButton, row, options, output, runAI, esc, meter } from './common.js';
export function batchView() {
  const total = Object.keys(studio().words).length,
    count = remaining().length;
  const card = screen.batch?.[screen.wordAt],
    r = screen.result;
  return `<section class="s-paper">
 <span class="s-kicker">Latihan recall · ${total} / ${library.length} kartu terjawab benar</span>${meter(total, library.length)}
 ${row(
   `<select id="sGroup" aria-label="Jenis paket">${options(groups, screen.group || 'Idiom')}</select>`,
   !card && count ? button('Mulai ' + Math.min(count, 5) + ' kartu', 'batch', '', 'main') : '',
   goButton('Review tersimpan', 1),
 )}
 ${
   card
     ? `<div class="s-info"><b>${screen.wordAt + 1}/${screen.batch.length} · ${esc(card.lv)} · ${esc(card.meaning)}</b><p>${esc(card.example.replace(new RegExp(card.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '____'))}</p>
 ${r ? output((r.correct ? 'Tepat' : 'Masuk review · jawaban lo “' + r.value + '”') + '\n' + card.term + ' · ' + card.example) + row(button('Lanjut', 'wordNext', '', 'main'), runAI('Contoh lain dari AI', 'askV')) + output(screen.wordAI) : `<input class="answer-compact" style="width:${card.term.includes(' ') ? 32 : 16}ch;max-width:100%" aria-label="Tebak frasa" placeholder="Isi bagian yang hilang" id="sGuess" maxlength="240">${row(button('Periksa', 'guess', '', 'main'), button('Belum tahu', 'skip'))}`}</div>`
     : `<p>${count ? count + ' kartu tersisa dalam kategori ini. Jawab tanpa melihat kartu. Yang sulit masuk Review.' : 'Kategori ini selesai. Pilih kategori lain, buka Review, atau tambahkan kata dari bacaan lo.'}</p>`
 }
 <small>Gunakan idiom secara natural saat Speaking. Untuk Writing akademik, mulai dari kolokasi. Level adalah panduan belajar, tanpa jaminan kemunculan di ujian.</small></section>`;
}
