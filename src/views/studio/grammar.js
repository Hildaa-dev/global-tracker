import { videoLink } from './resources.js';
import { screen, scheduled, studio } from '../../models/studio/state.js';
import { groups, fillBlank } from '../../models/studio/curriculum.js';
import {
  lessons,
  guide,
  progress,
  activeLesson,
  exercise,
  levels,
  passed,
} from '../../models/studio/grammar.js';
import {
  esc,
  button,
  options,
  field,
  shortField,
  meter,
  output,
  row,
  title,
  runAI,
} from './common.js';

const council = 'https://learnenglish.britishcouncil.org/grammar';
const cambridge = 'https://dictionary.cambridge.org/grammar/british-grammar/';
const feedback = (q, l) =>
  q
    ? `<div class="s-info ${q.correct ? '' : 'retry'}"><strong>${q.correct ? 'Tepat' : 'Coba perhatikan · Belum cocok dengan acuan'} · ${esc(q.key)}</strong><p>Jawaban lo: ${esc(q.value)}</p><p lang="en">${esc(q.whole ? q.key : fillBlank(q.sentence, q.key))}</p><p>${esc(q.explain || l.rule)}</p></div>`
    : '';

function list() {
  const due = scheduled().map(([k]) => k);
  const records = studio().lessons;
  const mastered = lessons.filter((l) => records[l.id] && passed(records[l.id])).length;
  const first =
    lessons.find((l) => l.level === 'B1' && !records[l.id]?.history?.length) ||
    lessons.find((l) => !records[l.id]?.history?.length);
  const filtered = lessons.filter((l) => {
    const p = records[l.id];
    return (
      (!screen.level || screen.level === l.level) &&
      (!screen.grammarGroup || screen.grammarGroup === l.group) &&
      (!screen.filter ||
        (screen.filter === 'due'
          ? due.includes(l.id)
          : screen.filter === 'ok'
            ? p && passed(p)
            : !p?.answers?.length && !p?.history?.length))
    );
  });
  return `<section class="s-paper">${title('A1–C2 · Grammar Academy', 'Belajar grammar bertahap')}
 <p>${lessons.length} materi · 15 soal tiap tingkat. Mulai dari B1, lalu ulang fondasi A1–A2 kalau masih sering salah. Nggak perlu mengejar semua materi sekaligus.</p>
 <div class="s-info"><strong>${mastered} / ${lessons.length} materi dikuasai</strong>${meter(mastered, lessons.length)}
 ${first ? '<p>Rekomendasi berikutnya: ' + esc(first.name) + '</p>' + button('Mulai materi', 'lesson', first.id, 'main') : '<p>Pilih materi untuk review.</p>'}</div>
 ${row(
   `<input type="search" class="g-search" aria-label="Cari materi grammar" id="gSearch" placeholder="Cari tense, article, clause..." value="${esc(screen.grammarQuery || '')}">`,
   `<select aria-label="Kelompok grammar" id="gGroup">${options([['', 'Semua kelompok'], ...groups], screen.grammarGroup || '')}</select>`,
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
 <div id="gCourseList">${groups
   .map((group) => {
     const rows = filtered.filter((l) => l.group === group);
     return rows.length
       ? `<section class="g-course-group"><h3>${esc(group)} · ${rows.length} materi</h3><div class="s-list">${rows
           .map((l) => {
             const p = records[l.id];
             return `<button class="s-option" data-grammar-search="${esc([l.name, l.rule, l.group, l.level].join(' ').toLowerCase())}" data-studio="lesson" data-val="${l.id}"><span class="s-kicker">${l.level} · ${due.includes(l.id) ? 'Review hari ini' : p && passed(p) ? 'Dikuasai' : (p?.answers.length || 0) + '/15'}</span><strong>${esc(l.name)}</strong><span>${esc(l.example)}</span></button>`;
           })
           .join('')}</div></section>`
       : '';
   })
   .join('')}</div><p id="gNoMatches" hidden>Belum ada materi dengan filter ini.</p>
 <small>Rangkuman dan latihan original. Referensi: Raymond Murphy, English Grammar in Use edisi 5 (2019), dan Betty S. Azar, Understanding and Using English Grammar edisi 3. Label CEFR adalah tingkat belajar internal, bukan klasifikasi resmi buku atau prediksi band IELTS.</small></section>`;
}
export function filterGrammarList() {
  const query = (screen.grammarQuery || '').trim().toLowerCase();
  let count = 0;
  document.querySelectorAll('.g-course-group').forEach((group) => {
    let visible = 0;
    group.querySelectorAll('[data-grammar-search]').forEach((tile) => {
      tile.hidden = !query.split(/\s+/).every((term) => tile.dataset.grammarSearch.includes(term));
      if (!tile.hidden) visible++;
    });
    group.hidden = !visible;
    count += visible;
  });
  const empty = document.getElementById('gNoMatches');
  if (empty) empty.hidden = count > 0;
}
function refs(l, video = '') {
  const reference = l.ref.replace(/\bM /g, 'Murphy unit ').replace(/\bA /g, 'Azar bab / bagian ');
  return `<div class="g-refs"><strong>Referensi pendalaman</strong><small>${esc(reference)} · petunjuk topik, bukan salinan halaman buku.</small><a href="${council}" target="_blank" rel="noopener noreferrer">British Council · Grammar & practice</a><a href="${cambridge}" target="_blank" rel="noopener noreferrer">Cambridge Dictionary · English Grammar Today</a></div>${video ? videoLink(video, l.name) : ''}`;
}
function notes(l) {
  if (l.questions) {
    return `<h3>Konsep & penggunaan</h3><p>${esc(l.rule)}</p>
      <h3>Pola yang perlu diingat</h3><div class="g-form">${l.forms.map((x) => '<div lang="en">' + esc(x) + '</div>').join('')}</div>
      <h3>Contoh, kesalahan umum & alasan</h3>${l.questions
        .map((q) => {
          const sample = q.sentence.replaceAll('@', 'Maya');
          return `<div class="g-fix"><del lang="en">${esc(fillBlank(sample, q.wrong))}</del><strong lang="en">${esc(fillBlank(sample, q.key))}</strong><p>${esc(q.why)}</p></div>`;
        })
        .join('')}
      <h3>Praktik di IELTS & kehidupan nyata</h3><p>${esc(l.task)} Setelah membaca contoh, jelaskan pola dengan kata-kata sendiri, lalu buat dua kalimat berbeda tanpa melihat catatan.</p>
      ${refs(l)}${l.level === 'C1' || l.level === 'C2' ? '<div class="g-refs"><a href="https://www.youtube.com/results?search_query=' + encodeURIComponent(l.name + ' JenniferESL BBC Learning English') + '" target="_blank" rel="noopener noreferrer">Cari video penjelasan topik ini</a></div>' : ''}`;
  }
  const [video, patterns, example, translation, detail, error, fix, why, task] = guide[l.id];
  return `<p>${esc(l.rule)}</p><div class="s-info"><strong lang="en">${esc(example)}</strong><p>${esc(translation)}</p></div>
  <h3>Cara pakai</h3><p>${esc(detail)}</p><div class="g-form">${patterns
    .split(' | ')
    .map((x) => '<div>' + esc(x) + '</div>')
    .join('')}</div><p>${esc(l.example)}</p>
  <h3>Kesalahan umum</h3><div class="g-fix"><del>${esc(error)}</del><strong>${esc(fix)}</strong><p>${esc(why)}</p></div>
  <h3>Coba di IELTS</h3><p>${esc(task)}</p>${refs(l, video)}`;
}
export function grammar() {
  if (!screen.grammar) return list();
  const l = activeLesson(),
    p = progress(l.id),
    n = p.answers.length,
    q = exercise(l, n, p.stage, p.round);
  const idx = lessons.indexOf(l),
    next = lessons[idx + 1],
    prev = lessons[idx - 1];
  const groupLessons = lessons.filter((x) => x.group === l.group);
  const missing = groupLessons
    .slice(0, groupLessons.indexOf(l))
    .find((x) => !studio().lessons[x.id]?.history?.length);
  const related =
    lessons.find((x) => x.id === l.related) ||
    groupLessons.find((x) => x !== l && x !== prev && x.level === l.level) ||
    groupLessons.find((x) => x !== l);
  const link = (x) => button(x.name, 'lesson', x.id);
  return `<div class="g-layout"><section class="s-paper">
  ${row(button('Daftar materi', 'lesson'), '<span class="s-kicker">' + esc(l.group) + ' · ' + l.level + '</span>')}
  <h2>${esc(l.name)}</h2><a class="g-mobile-guide" href="#gLessonGuide">Panduan & progres materi</a>
  ${notes(l)}
  <div id="drills" tabindex="-1"><h3>Latihan · 15 soal</h3><p class="small muted">Easy: pilih jawaban · Medium: isi bagian kosong · Hard: koreksi bentuk dalam kurung. Campuran: 15 soal termasuk susun kalimat, penyuntingan dan dua transformasi lintas topik. Skor campuran terpisah dari syarat penguasaan.</p></div>
  ${row(...levels.map((label, i) => button(label, 'level', i, p.stage === i ? 'main' : '')))}
  ${meter(n, 15)}
  ${
    n === 15
      ? `<h3>Hasil ${p.history[0]?.score ?? Math.round((p.answers.filter((a) => a.correct).length / 15) * 100)}% · Review ${esc(p.due || '')}</h3>${button('Tes ulang', 'restart', '', 'main')}`
      : `<h3>Soal ${n + 1} / 15</h3>${q.kind ? '<strong>' + esc(q.kind) + '</strong><p>' + esc(q.cue || 'Pilih jawaban yang benar.') + '</p>' : ''}${q.source ? '<p lang="en">' + esc(q.source) + '</p>' : ''}<p class="s-prompt" lang="en">${esc(q.sentence)}</p>
  ${p.stage === 0 || q.select ? row(...q.choices.map((x) => button(x, 'answerG', x))) : shortField(p.stage === 2 ? 'Koreksi bagian dalam kurung siku' : q.whole ? 'Kalimat lengkap' : 'Jawaban', 'sGrammar', '', p.stage === 1 ? q.choices.join(' / ') : 'Ketik jawaban', 420, q.whole ? 99 : q.key.trim().split(/\s+/).length) + button('Periksa', 'answerG', '', 'main') + '<small>Enter untuk periksa. Untuk artikel kosong, ketik no article.</small>'}`
  }
  ${feedback(p.answers.at(-1), l)}
  <details><summary>Lihat jawaban yang keliru</summary>${
    p.answers
      .filter((a) => !a.correct)
      .map((a) => feedback(a, l))
      .join('') || '<p>Belum ada kesalahan.</p>'
  }</details>
  ${field('Pakai pola ini dalam kalimat sendiri', 'sOwn', p.own, 'Tulis minimal empat kata', 500)}
  ${row(button('Sudah gue cek', 'own'), runAI('Bahas bersama AI', 'askG'))}
  ${output(p.ai)}<small>${passed(p) ? 'Dikuasai' : p.checked ? 'Kalimat sudah dicek sendiri' : 'Target penguasaan'} · Minimal 85% dua kali berturut-turut di Easy, Medium atau Hard dan satu contoh yang lo cek sendiri. Campuran untuk latihan tambahan.</small>
  ${p.v11Answers ? `<details><summary>Arsip V11 · ${p.v11Answers.length} jawaban</summary>${p.v11Answers.map((a) => feedback(a, l)).join('')}</details>` : ''}
  </section><aside class="s-paper g-guide" id="gLessonGuide">
  <strong>Progres materi · ${idx + 1}/${lessons.length}</strong><small>${n} / 15 dijawab · ${p.answers.filter((x) => x.correct).length} benar</small>${meter(n, 15)}
  <a href="#drills" class="s-btn">Ke latihan</a>${button('Tambah ke ulangan', 'scheduleG')}
  ${next ? button('Materi berikutnya', 'lesson', next.id, 'main') : button('Semua materi', 'lesson')}
  <details class="g-extra" ${screen.narrow ? '' : 'open'}><summary>Prasyarat & materi terkait</summary>
  ${prev ? '<b>Materi sebelumnya</b>' + link(prev) : ''}
  ${missing && missing !== prev ? '<small>Belum dites dalam kelompok ini</small>' + link(missing) : ''}
  ${related ? '<b>Materi terkait</b>' + link(related) : ''}
  </details><details><summary>Jalur ${esc(l.group)} · ${groupLessons.filter((x) => studio().lessons[x.id]?.history?.length).length}/${groupLessons.length}</summary>
  <div class="g-toc">${groupLessons.map((x) => button((studio().lessons[x.id]?.history?.length ? '✓ ' : '') + x.name, 'lesson', x.id, x === l ? 'active' : '')).join('')}</div></details>
  ${button('Semua kelompok grammar', 'lesson')}
  </aside></div>`;
}
