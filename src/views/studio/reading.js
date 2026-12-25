import { reader, passages, passage } from '../../models/studio/reading.js';
import { screen } from '../../models/studio/state.js';
import { esc, button, options, row, title, output, meter } from './common.js';
function marked(text, quotes) {
  const quote = quotes.find((t) => text.includes(t));
  if (!quote) return esc(text);
  const index = text.indexOf(quote);
  return (
    esc(text.slice(0, index)) +
    '<mark>' +
    esc(quote) +
    '</mark>' +
    marked(text.slice(index + quote.length), quotes)
  );
}
export function readingView() {
  const p = passage(),
    r = reader(),
    q = p.questions[r.i],
    a = r.answers[r.i],
    total = p.questions.length,
    n = Object.keys(r.answers).length;
  return `<section class="s-paper">${title('Reading · ' + passages.length + ' bacaan', 'Temukan bukti di teks')}
 ${row(
   `<select aria-label="Pilih bacaan" id="sReading">${options(
     passages.map((x, i) => [i, x.level + ' · ' + x.title]),
     screen.reading,
   )}</select>`,
   p.id === 'studio12-study' ? '' : button('Tes dengan timer & pena', 'timed', p.id),
 )}
 <div class="s-split"><div><h3>${esc(p.title)}</h3><small>Blok kata atau kalimat dalam satu paragraf, lalu pilih tindakan.</small>
 ${row(button('Tandai', 'highlight'), button('Simpan kata', 'capture'), button('Hapus tanda terakhir', 'undo'))}
 <div id="sPassage" lang="en">${p.passage.map(([label, text]) => `<p><b>${esc(label)}</b> ${marked(text, r.evidence)}</p>`).join('')}</div></div>
 <div class="s-side"><span class="s-kicker">${esc(q.topic)} · ${r.i + 1} / ${total}</span>
 ${meter(n, total)}<p class="s-prompt">${esc(q.prompt)}</p>
 ${q.options?.length ? row(...q.options.map((x) => button(x, 'read', x, a?.value === x ? 'active' : ''))) : `<input class="answer-compact" style="width:${q.answer.some((a) => String(a).includes(' ')) ? 32 : 16}ch;max-width:100%" id="sAnswer" aria-label="Jawaban" value="${esc(a?.value)}" placeholder="Ketik jawaban">${button('Periksa', 'read', '', 'main')}`}
 ${a ? output((a.ok ? 'Tepat' : 'Cek lagi') + ' · ' + q.answer.join(' / ') + '\n' + q.explain) : ''}
 ${row(r.i ? button('Sebelumnya', 'question', r.i - 1) : '', r.i < total - 1 ? button('Selanjutnya', 'question', r.i + 1, 'main') : button('Ulang bacaan', 'readAgain'))}
 <small>${Object.values(r.answers).filter((x) => x.ok).length} benar · ${n} dijawab</small>
 </div></div></section>`;
}
