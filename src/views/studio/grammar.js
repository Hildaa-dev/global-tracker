import { screen, studio, scheduled } from '../../models/studio/state.js';
import {
  lessons,
  progress,
  activeLesson,
  exercise,
  levels,
  passed,
} from '../../models/studio/grammar.js';
import { esc, button, options, field, meter, output, row, title, runAI } from './common.js';
const feedback = (q) =>
  q
    ? `<p class="s-info ${q.correct ? '' : 'retry'}"><b>${q.correct ? 'Tepat' : 'Coba perhatikan'} · ${esc(q.key)}</b> · Jawaban lo “${esc(q.value)}”<br>${esc(q.sentence.replace(/___|\[ [^\]]+ \]/, q.key))}</p>`
    : '';
function list() {
  const due = scheduled().map(([k]) => k);
  const filtered = lessons.filter((l) => {
    const p = studio().lessons[l.id];
    return (
      (!screen.level || screen.level === l.level) &&
      (!screen.filter ||
        (screen.filter === 'due'
          ? due.includes(l.id)
          : screen.filter === 'ok'
            ? p && passed(p)
            : !p?.answers.length && !p?.history.length))
    );
  });
  return `<section class="s-paper">${title('Fondasi sampai lanjutan', 'Grammar Academy')}
 <p>Mulai dari subjek dan kata kerja. Setiap materi punya tiga tingkat latihan dengan 20 soal per tingkat.</p>
 ${row(
   `<select aria-label="Level grammar" id="sLevel">${options([['', 'Semua level'], 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'], screen.level)}</select>`,
   `<select aria-label="Status belajar" id="sFilter">${options(
     [
       ['', 'Semua status'],
       ['new', 'Belum mulai'],
       ['due', 'Perlu diulang'],
       ['ok', 'Dikuasai'],
     ],
     screen.filter,
   )}</select>`,
 )}
 <div class="s-list">${
   filtered
     .map((l) => {
       const p = studio().lessons[l.id];
       return `<button class="s-option" data-studio="lesson" data-val="${l.id}"><span class="s-kicker">${l.level} · ${due.includes(l.id) ? 'Review hari ini' : p && passed(p) ? 'Dikuasai' : (p?.answers.length || 0) + '/20'}</span><strong>${l.name}</strong><span>${l.example}</span></button>`;
     })
     .join('') || '<p>Belum ada materi dengan filter ini.</p>'
 }</div></section>`;
}
export function grammar() {
  if (!screen.grammar) return list();
  const l = activeLesson(),
    p = progress(l.id),
    n = p.answers.length,
    q = exercise(l, n, p.stage, p.round);
  return `<section class="s-paper">${row(button('Daftar materi', 'lesson'), ...levels.map((label, i) => button(label, 'level', i, p.stage === i ? 'main' : '')))}
 ${title(l.level + ' · ' + levels[p.stage], l.name)}<p>${l.rule}</p><div class="s-info">${l.example}</div>
 ${meter(n, 20)}
 ${
   n === 20
     ? `<h3>Hasil ${p.history[0].score}% · Review ${esc(p.due)}</h3>${button('Tes ulang', 'restart', '', 'main')}`
     : `<h3>Soal ${n + 1} / 20</h3><p class="s-prompt">${esc(q.sentence)}</p>
 ${p.stage === 0 ? row(...q.choices.map((x) => button(x, 'answerG', x))) : field(p.stage === 2 ? 'Koreksi bagian dalam kurung siku' : 'Lengkapi bagian kosong', 'sGrammar', '', p.stage === 1 ? q.choices.join(' / ') : 'Ketik hanya bentuk yang tepat', 90) + button('Periksa', 'answerG', '', 'main')}`
 }
 ${feedback(p.answers.at(-1))}${p.answers.at(-1)?.correct === false ? output(l.rule) : ''}
 <details><summary>Lihat jawaban yang keliru</summary>${
   p.answers
     .filter((a) => !a.correct)
     .map(feedback)
     .join('') || '<p>Belum ada kesalahan.</p>'
 }</details>
 ${field('Pakai pola ini dalam kalimat sendiri', 'sOwn', p.own, 'Tulis minimal empat kata', 500)}
 ${row(button('Sudah gue cek', 'own'), runAI('Bahas bersama AI', 'askG'))}
 ${output(p.ai)}<small>${passed(p) ? 'Dikuasai' : p.checked ? 'Kalimat sudah dicek sendiri' : 'Target penguasaan'} · Minimal 85% dua kali berturut-turut dan satu contoh yang lo cek sendiri.</small>
 </section>`;
}
