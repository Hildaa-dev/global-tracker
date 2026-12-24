import { videoLink } from './resources.js';
import { screen, scheduled } from '../../models/studio/state.js';
import {
  lessons,
  guide,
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
    const p = progress(l.id);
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
 <p>Mulai dari subjek dan kata kerja. Setiap materi punya tiga tingkat latihan dengan 15 soal per tingkat.</p>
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
       const p = progress(l.id);
       return `<button class="s-option" data-studio="lesson" data-val="${l.id}"><span class="s-kicker">${l.level} · ${due.includes(l.id) ? 'Review hari ini' : p && passed(p) ? 'Dikuasai' : (p?.answers.length || 0) + '/15'}</span><strong>${l.name}</strong><span>${l.example}</span></button>`;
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
  const [video, patterns, example, translation, detail, error, fix, why, task] = guide[l.id];
  const idx = lessons.indexOf(l),
    next = lessons[idx + 1],
    prev = lessons[idx - 1];
  const missing = lessons.slice(0, idx).find((x) => !progress(x.id).history.length);
  const link = (x) => button(x.name, 'lesson', x.id);
  return `<div class="g-layout"><section class="s-paper">
${row(button('Daftar materi', 'lesson'), '<span class="s-kicker">Unit ' + (idx + 1) + ' / ' + lessons.length + ' · ' + l.level + '</span>')}
<h2>${l.name}</h2><p>${l.rule}</p>
<div class="s-info"><strong>${example}</strong><p>${translation}</p></div>
<h3>Cara pakai</h3><p>${detail}</p>
<div class="g-form">${patterns
    .split(' | ')
    .map((x) => '<div>' + x + '</div>')
    .join('')}</div>
<p>${l.example}</p>
<h3>Kesalahan umum</h3><div class="g-fix"><del>${error}</del><strong>${fix}</strong><p>${why}</p></div>
<h3>Coba di IELTS</h3><p>${task}</p>
${videoLink(video, l.name)}
<div id="drills" tabindex="-1"><h3>Latihan · 15 soal</h3></div>
${row(...levels.map((label, i) => button(label, 'level', i, p.stage === i ? 'main' : '')))}
 
 ${meter(n, 15)}
 ${
   n === 15
     ? `<h3>Hasil ${p.history[0].score}% · Review ${esc(p.due)}</h3>${button('Tes ulang', 'restart', '', 'main')}`
     : `<h3>Soal ${n + 1} / 15</h3><p class="s-prompt">${esc(q.sentence)}</p>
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
 ${p.v11Answers ? `<details><summary>Arsip V11 · ${p.v11Answers.length} jawaban</summary>${p.v11Answers.map(feedback).join('')}</details>` : ''}
 </section><aside class="s-paper g-guide">
 <strong>Progres materi</strong><small>${n} / 15 dijawab · ${p.answers.filter((x) => x.correct).length} benar</small>${meter(n, 15)}
 <a href="#drills" class="s-btn">Ke latihan</a>${button('Tambah ke ulangan', 'scheduleG')}
 ${next ? button('Materi berikutnya', 'lesson', next.id, 'main') : button('Semua materi', 'lesson')}
<details class="g-extra" ${screen.narrow ? '' : 'open'}><summary>Prasyarat dan materi terkait</summary> ${prev ? '<b>Pahami dahulu</b>' + link(prev) : ''}
 ${missing && missing !== prev ? '<small>Belum selesai dari unit sebelumnya</small>' + link(missing) : ''}
 <b>Materi terkait</b>${link(lessons.find((x) => x.id === { object: 'pronouns', mixed: 'condition', past: 'perfect', agreement: 'inversion', count: 'trends', gerund: 'infinitive', trends: 'perfect', relative: 'agreement', report: 'passive', contrast: 'clause', inversion: 'agreement', clause: 'contrast', condition: 'past', passive: 'past', perfect: 'past', pronouns: 'object', infinitive: 'gerund' }[l.id]))}
 </details><details><summary>Urutan belajar · ${lessons.filter((x) => progress(x.id).history.length).length}/${lessons.length}</summary>
 ${lessons.map((x, i) => button((progress(x.id).history.length ? '✓ ' : '') + (i + 1) + '. ' + x.name, 'lesson', x.id, x === l ? 'active' : '')).join('')}</details>
 </aside></div>`;
}
