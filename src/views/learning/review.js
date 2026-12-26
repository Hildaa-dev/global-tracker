import { studyUI } from '../../models/core/runtime.js';
import { dueWords, savedWords } from '../../models/learning/store.js';
import { today } from '../../models/shared/date.js';
import { adaptiveCompare } from '../practice/adaptive.js';
import { esc } from '../shared/dom.js';
import { action } from '../shared/ui.js';
import { wordBody } from '../vocabulary/word.js';
import { learningButton, sectionCard } from './ui.js';

function renderReviews(rows) {
  const w = dueWords()[0],
    up = savedWords()
      .filter((x) => x.due > today())
      .sort((a, b) => a.due.localeCompare(b.due))[0];
  return (
    sectionCard(
      'Ingat tanpa melihat · ' + dueWords().length + ' kartu',
      w
        ? `<div class="nFocus"><small>TAHAP ${w.step + 1} / 6</small><h2>${esc(w.term)}</h2><p>Sebutkan arti dan buat satu kalimat tanpa membuka catatan.</p>${studyUI.revealedWordId === w.id ? wordBody(w) + '<div class="row">' + learningButton('Lupa · ulang besok', 'forget', w.id) + learningButton('Ingat', 'remember', w.id, true) + '</div>' : learningButton('Buka jawaban', 'flip', w.id, true)}</div>`
        : '<p>' +
            (up ? 'Review berikutnya · ' + esc(up.due) : 'Belum ada kartu jatuh tempo.') +
            '</p>' +
            learningButton('Buka koleksi', 'page', 0),
    ) +
    sectionCard(
      'Tes ulang skill',
      rows
        .filter((r) => r.due)
        .map(renderSkillRow)
        .join('') ||
        '<p>Belum ada tes jatuh tempo. Jadwalkan dari Materi di peta kemampuan.</p>' +
          learningButton('Peta kemampuan', 'page', 2),
    ) +
    sectionCard(
      'Ritme review',
      '<p>Hari pertama, lalu H+1, 3, 7, 14, dan 30. Kalau lupa, mulai lagi besok. Hasil kartu dinilai sendiri.</p>' +
        savedWords()
          .filter((w) => w.history.length)
          .map(
            (w) =>
              '<details><summary>' +
              esc(w.term) +
              ' · ' +
              w.history.filter((z) => z.ok).length +
              '/' +
              w.history.length +
              ' ingat</summary>' +
              w.history
                .map((x) => '<p>' + esc(x.date) + ' · ' + (x.ok ? 'Ingat' : 'Lupa') + '</p>')
                .join('') +
              '</details>',
          )
          .join(''),
    )
  );
}

function renderSkillRow(r) {
  const total = r.all.reduce((s, z) => s + z.n, 0),
    hit = r.all.reduce((s, z) => s + z.hits, 0);
  const late = r.all.filter((z) => z.retention).at(-1);
  return (
    '<article class="review-item">' +
    adaptiveCompare(r) +
    '<details><summary>Riwayat · ' +
    hit +
    '/' +
    total +
    ' soal baru</summary><p>Retensi · ' +
    (late
      ? late.hits + '/' + late.n + ' benar pada ' + esc(late.date)
      : 'belum diuji setelah 7 hari') +
    '</p>' +
    r.all
      .map(
        (x) =>
          '<p>' +
          esc(x.date) +
          ' · ' +
          x.hits +
          '/' +
          x.n +
          ' benar' +
          (x.retention ? ' · retensi' : '') +
          '</p>',
      )
      .join('') +
    '<p>Contoh soal · ' +
    esc(r.q.prompt) +
    '</p></details></article>'
  );
}

function renderSkillMap(rows) {
  return sectionCard(
    'Personal Knowledge Map',
    '<p>Per topik dan tingkat kesulitan. Persentase menunjukkan hasil terbaru pada soal baru. Sampel kecil belum cukup untuk menilai penguasaan.</p><div class="row">' +
      ['', 'Grammar', 'Reading', 'Listening']
        .map((s) => learningButton(s || 'Semua', 'filter', s, s === studyUI.skillFilter))
        .join('') +
      '</div><div class="nGrid">' +
      (rows
        .filter((r) => !studyUI.skillFilter || r.s.skill === studyUI.skillFilter)
        .map(renderSkillRow)
        .join('') || '<p>Belum ada hasil untuk bagian ini.</p>') +
      '</div>' +
      action('Buka latihan', 'g7skill', 'secondary', studyUI.skillFilter || 'Grammar'),
  );
}

export { renderReviews, renderSkillMap };
