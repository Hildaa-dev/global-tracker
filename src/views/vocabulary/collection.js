import { studyUI } from '../../models/core/runtime.js';
import { savedWords } from '../../models/learning/store.js';
import { normalizeTerm, starterWords } from '../../models/vocabulary/catalog.js';
import { learningButton, sectionCard, wordField } from '../learning/ui.js';
import { esc } from '../shared/dom.js';
import { renderFlashcards } from './cards.js';
import { wordBody } from './word.js';

function renderVocabulary() {
  const first = renderFlashcards();
  if (studyUI.quiz || !studyUI.personalDeck) return first;
  const available = starterWords
    .map((p, i) => [p, i])
    .filter(([p]) => !savedWords().some((w) => normalizeTerm(w.term) === normalizeTerm(p[0])));
  return (
    first +
    sectionCard(
      'Koleksi lo · ' + savedWords().length,
      `<div class="row"><input id="nineSearch" aria-label="Cari kosakata" placeholder="Cari kata, arti, atau topik" value="${esc(studyUI.collectionFilter)}">${learningButton('Tambah kata', 'add', '', true)}</div>
 <p>Blok kata di bacaan atau pembahasan IELTS, lalu pilih “Simpan kosakata”.</p>
 <div class="nGrid">${savedWords()
   .map(
     (w) =>
       `<article data-word="${esc([w.term, w.meaning, w.example, w.source, w.pattern, w.syn].join(' ').toLowerCase())}"><h3>${esc(w.term)}</h3>${wordBody(w)}<small>${w.due ? 'Review · ' + esc(w.due) : 'Siklus selesai'} · ${w.history.length} sesi</small><div class="row">${learningButton('Pakai di kalimat', 'use', w.id)}${learningButton('Edit', 'edit', w.id)}</div></article>`,
   )
   .join('')}</div><p id="none9" hidden>Belum ada yang cocok.</p>`,
    ) +
    (available.length
      ? sectionCard(
          'Pilihan awal',
          '<p>Ambil tiga frasa dulu. Klik untuk melihat contoh dan menyesuaikan artinya sebelum disimpan.</p><div class="row">' +
            available.map(([p, i]) => learningButton(p[0], 'seed', i)).join('') +
            '</div>',
        )
      : '')
  );
}

function renderWordFields(w, term, source) {
  const more = w && (w.pattern || w.example || w.syn || w.source);
  const tip = (label, key, value, hint) =>
    wordField(label, key, value) + '<small>' + hint + '</small>';
  return (
    '<div class="form-stack"><p>Cukup isi dua kolom pertama. Setelah disimpan, buka Ruang IELTS dan ketuk kartu untuk melihat artinya.</p>' +
    wordField('1 · Kata atau frasa Inggris', 'term', w?.term || term, true) +
    '<small>Contoh · a refundable deposit</small>' +
    wordField('2 · Arti sesuai bacaan', 'meaning', w?.meaning, true) +
    '<small>Tulis dengan bahasa sendiri. Contoh · uang jaminan yang bisa dikembalikan.</small><details ' +
    (more ? 'open' : '') +
    '><summary>Tambahkan contoh dan catatan (opsional)</summary><div class="form-stack">' +
    tip(
      'Contoh kalimat',
      'example',
      w?.example,
      'Pakai kata tadi dalam kalimat, misalnya “The library requires a refundable deposit.”',
    ) +
    tip(
      'Pasangan kata atau pola',
      'pattern',
      w?.pattern,
      'Tulis kata yang sering muncul bersama, misalnya pay a deposit atau ask for a refund.',
    ) +
    tip(
      'Sinonim atau pembeda',
      'syn',
      w?.syn,
      'Contoh · refundable bisa dikembalikan, non-refundable tidak.',
    ) +
    tip('Topik / sumber', 'source', w?.source || source, 'Misalnya Listening · peminjaman buku.') +
    '</div></details></div>'
  );
}

export { renderVocabulary, renderWordFields };
