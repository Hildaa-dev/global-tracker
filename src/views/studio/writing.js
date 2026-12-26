import { bookPath } from './bookPath.js';
import { topics, tasks, writing, source, dueTexts } from '../../models/studio/writing.js';
import { screen } from '../../models/studio/state.js';
import { lessons } from '../../models/studio/grammar.js';
import {
  esc,
  button,
  row,
  field,
  title,
  options,
  output,
  meter,
  runAI,
  goButton,
} from './common.js';

function lineView(w) {
  const i = screen.step,
    [prompt, answer, alt, lesson] = source()[i],
    done = w.checked[i];
  const grammar = lessons.find((l) => l.id === lesson);
  const clues = [
    grammar.rule,
    'Awal contoh · ' + answer.split(' ').slice(0, 2).join(' '),
    answer
      .split(' ')
      .map((word) => word[0] + '…')
      .join(' '),
  ];
  return `<small>Kalimat ${i + 1} / 6</small><h3 class="s-prompt">${esc(prompt)}</h3>
 ${field('Versi bahasa Inggris', 'sLine', w.lines[i], 'Ketik satu kalimat…', 520)}
 ${row(button('Periksa', 'line', '', 'main'), button('Petunjuk ' + screen.hints + '/3', 'hint'), button(screen.show ? 'Tutup contoh' : 'Lihat contoh', 'example'))}
 ${output(clues.slice(0, screen.hints).join('\n'))}
 ${done ? output([done.known ? 'Sesuai dengan salah satu contoh.' : 'Versi lo berbeda. Bandingkan maknanya dengan dua contoh di bawah. Parafrasa lain juga bisa benar.', ...done.advice].join('\n')) : ''}
 ${done || screen.show ? `<div class="s-info"><strong>Contoh natural</strong><p>${answer}</p><p>${alt}</p>${grammar.rule}</div>${row(button(grammar.name, 'lesson', lesson), runAI('Minta feedback AI', 'askW'))}${output(done?.ai)}` : ''}
 ${row(i ? button('Sebelumnya', 'step', i - 1) : '', i < 5 ? button('Selanjutnya', 'step', i + 1) : button('Gabungkan', 'stage', 1, 'main'))}`;
}
function paragraph(w) {
  return `${field('Rapikan transisi dan pilihan kata', 'sParagraph', w.paragraph, 'Gabungkan ide menjadi satu paragraf')}
 ${row(button('Simpan revisi', 'revision', '', 'main'), runAI('Evaluasi paragraf', 'askW'))}
 ${output(w.ai)}<h3>Contoh paragraf</h3><p>${source()
   .map((line) => line[1])
   .join(' ')}</p>
 ${w.due ? `<p>Jadwal tes ulang · ${esc(w.due)}</p>${button('Tulis ulang dari awal', 'rewrite')}` : ''}
 ${w.versions.map((v, i) => `<details ${i < 2 ? 'open' : ''}><summary>${i ? 'Versi sebelumnya' : 'Revisi terbaru'} · ${esc(v.date)}</summary><p>${esc(v.body)}</p></details>`).join('')}`;
}
export function writingView() {
  const w = writing(),
    n = Object.keys(w.checked).length;
  const reviews = dueTexts();
  return `<section class="s-paper">${title('Writing · terjemahan terpandu', 'Dari kalimat ke paragraf')}
 ${bookPath()}
 ${reviews.map(([id]) => button('Tes ulang · ' + topics[id][0], 'topic', id)).join('')}
 ${row(
   `<select id="sTopic" aria-label="Topik tulisan">${options(
     topics.map(([name, tag], i) => [i, tag + ' · ' + name]),
     screen.write,
   )}</select>`,
   button('1. Kalimat', 'stage', 0, !screen.stage ? 'main' : ''),
   button('2. Gabungkan', 'stage', 1, screen.stage ? 'main' : ''),
   goButton('Kalimat harian', 4),
 )}
 ${meter(n, 6)}
 <div class="s-split"><div>${screen.stage ? paragraph(w) : lineView(w)}</div>
 <aside class="s-side"><b>Paragraf sumber · ${n}/6</b>
 ${source()
   .map(([prompt], i) =>
     button(
       (w.checked[i] ? '✓ ' : i + 1 + '. ') + prompt,
       'step',
       i,
       screen.step === i && !screen.stage ? 'active' : '',
     ),
   )
   .join('')}</aside></div>
 <details><summary>Latihan IELTS Academic dengan timer</summary>
 <p>Pilih tugas untuk mengikuti sesi lengkap. Tempel draf dan instruksi di bawah untuk meminta evaluasi terpisah.</p>
 <select id="sTask" aria-label="Pilih tugas">${options(
   tasks.map((x) => [x.id, x.title]),
   screen.task,
 )}</select>
 ${button('Mulai tugas', 'task')}${field('Instruksi dan draf esai', 'sEssay', w.essay, 'Tempel soal, data dan esai', 7200)}
 ${runAI('Evaluasi 4 kriteria', 'essay')}${output(w.essayAI)}</details>
 </section>`;
}
