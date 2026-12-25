import { pronunciationFor } from '../../models/vocabulary/pronunciation.js';
import { studyUI } from '../../models/core/runtime.js';
import { learningState, savedWords } from '../../models/learning/store.js';
import { findSavedCard } from '../../models/vocabulary/cards.js';
import { today } from '../../models/shared/date.js';
import { activeCard, catalogPreferences, deck, library } from '../../models/vocabulary/catalog.js';
import { learningButton, sectionCard } from '../learning/ui.js';
import { esc } from '../shared/dom.js';
import { option } from '../shared/ui.js';
import { renderQuiz } from './quiz.js';

const speaking = {
  Percakapan:
    'Bayangin teman lo bertanya “How was your day?” Jawab atau lanjutkan obrolan memakai ungkapan ini.',
  Bisnis:
    'Bayangin lo sedang interview atau rapat. Buat satu kalimat profesional yang relevan dengan pekerjaan lo.',
  IELTS: 'Sampaikan satu pendapat dan alasannya seolah sedang menjawab IELTS Speaking Part 3.',
  Mengajar:
    'Bayangin lo menjelaskan kelas coding ke siswa atau tutor lain. Buat satu kalimat yang bisa lo pakai besok.',
  Slang: 'Bayangin lo lagi ngobrol sama teman dekat. Hindari ungkapan ini di IELTS Writing formal.',
};

function filterSelect(key, label, choices) {
  const selected = catalogPreferences()[key];
  const options = choices.map((value) => option(value, selected, value || 'Semua')).join('');
  return `<label>${label}<select data-pick="${key}">${options}</select></label>`;
}

function searchFilters() {
  return `
    <div class="pick92">
      ${filterSelect('lv', 'Level', ['', 'B1', 'B2', 'C1', 'C2'])}
      ${filterSelect('cat', 'Konteks', ['', 'Percakapan', 'Slang', 'IELTS', 'Bisnis', 'Mengajar'])}
      ${filterSelect('kind', 'Jenis', ['', 'Kata', 'Frasa', 'Idiom', 'Kolokasi'])}
    </div>
    <div class="row">
      <input id="find92" aria-label="Cari di katalog" maxlength="90"
        placeholder="Cari di semua level, misalnya decline" value="${esc(studyUI.searchQuery)}">
      ${learningButton('Cari', 'lookup')}
      ${learningButton('Lihat semua', 'reset92')}
    </div>`;
}

function catalogControls() {
  const personal = studyUI.personalDeck;
  const { mode } = catalogPreferences();
  return `
    <div class="row">
      ${learningButton('Katalog · ' + library.length, 'browse', '', !personal)}
      ${learningButton('Koleksi · ' + savedWords().length, 'mine', '', personal)}
      ${learningButton('Tambah sendiri', 'add')}
    </div>
    ${personal ? '' : searchFilters()}
    <div class="row">
      ${learningButton('EN → ID', 'direction', 'read', mode === 'read')}
      ${learningButton('ID → EN · Speaking', 'direction', 'speak', mode === 'speak')}
    </div>`;
}

function cardFace(card, speak) {
  const revealed = studyUI.showAnswer;
  const prompt = speak ? 'UCAPKAN DALAM BAHASA INGGRIS' : 'INGAT ARTINYA';
  const details = revealed
    ? `
    <span>${esc(speak ? card.meaning : card.term)}</span>
    <em>${esc(card.example)}</em>
    <span>${esc([card.pattern, card.syn].filter(Boolean).join(' · '))}</span>`
    : '';
  return `
    <button type="button" data-nine="turn" aria-pressed="${revealed}" class="flip-face">
      <small>${revealed ? 'JAWABAN & CONTOH' : prompt}</small>
      <strong>${esc(revealed === speak ? card.term : card.meaning)}</strong>
      ${details}
      <small>Ketuk untuk membalik</small>
    </button>`;
}

function speakingPractice(card, cards) {
  const { spoken } = catalogPreferences();
  const rating = spoken[card.id];
  const fluent = cards.filter((item) => spoken[item.id]?.ok).length;
  const status = rating ? ' · Kartu ini ' + (rating.ok ? 'lancar' : 'perlu diulang') : '';
  const rate = studyUI.showAnswer
    ? `
    <div class="row">
      ${learningButton('Masih blank', 'speakNo')}
      ${learningButton('Bisa ngomong', 'speakYes', '', true)}
    </div>
    <small>Nilai sendiri. Masih blank juga menyimpan kartu untuk review.</small>`
    : '';
  return `
    <p>${esc(speaking[card.cat] || 'Ucapkan satu kalimat dari pengalaman lo.')}</p>
    <small>${fluent} / ${cards.length} bisa diucapkan menurut penilaian lo${status}</small>
    ${rate}`;
}

function cardActions(saved, count) {
  const ready = studyUI.showAnswer && saved?.due && saved.due <= today();
  const review = ready
    ? `
    <div class="row">
      ${learningButton('Lupa · besok', 'forget', saved.id)}
      ${learningButton('Ingat', 'remember', saved.id, true)}
    </div>`
    : '';
  return `
    <div class="row">
      ${learningButton('Sebelumnya', 'move', -1)}
      ${learningButton('Berikutnya', 'move', 1)}
      ${learningButton('Acak', 'random92')}
      ${saved ? learningButton('Tersimpan · Review', 'page', 1) : learningButton('Simpan', 'keep92', '', true)}
    </div>
    ${review}
    <div class="row">
      ${learningButton('Kuis · ' + Math.min(10, count) + ' soal', 'quiz', '', true)}
      ${learningButton('Latihan isian', 'fill92')}
      ${learningButton('Pakai di kalimat', 'sentence92')}
    </div>`;
}

function quizHistory(quizzes) {
  if (!quizzes?.length) return '';
  const rows = quizzes
    .slice(0, 10)
    .map(
      (result) =>
        `<p>${esc(result.date)} · ${esc(result.score)}/${esc(result.count)} · ${esc(result.missed.join(', ') || 'Semua tepat')}</p>`,
    );
  return `<details><summary>Hasil kuis terakhir</summary>${rows.join('')}</details>`;
}

function renderFlashcards() {
  const cards = deck();
  if (studyUI.quiz) return renderQuiz();
  const controls = catalogControls();
  if (!cards.length) {
    const empty = studyUI.personalDeck
      ? '<p>Koleksi masih kosong. Pilih Simpan di katalog untuk mulai review.</p>' +
        learningButton('Buka katalog', 'browse', '', true)
      : '<p>Belum ada yang cocok. Coba konteks atau jenis lain.</p>' +
        learningButton('Tampilkan semua', 'reset92', '', true);
    return sectionCard('Vocabulary Bank', controls + empty);
  }

  const card = activeCard(cards);
  const speak = catalogPreferences().mode === 'speak';
  const saved = studyUI.personalDeck ? card : findSavedCard(card);
  return sectionCard(
    'Vocabulary Bank',
    `
    ${controls}
    <div class="between">
      <small>KARTU ${cards.indexOf(card) + 1} / ${cards.length}</small>
      <small>${esc(card.source || 'Koleksi pribadi')}</small>
    </div>
    <div class="fc9 ${studyUI.showAnswer ? 'back9' : ''}">
    ${cardFace(card, speak)}
    ${
      !speak || studyUI.showAnswer
        ? `<div class="gt-ipa">
    ${['UK', 'US']
      .map((label, i) => {
        const ipa = pronunciationFor(card.term)?.[i];
        return (
          '<button type="button" data-pronounce="' +
          (i ? 'en-US' : 'en-GB') +
          '" data-term="' +
          esc(card.term) +
          '"><b>🔊 ' +
          label +
          '</b> <span lang="en">' +
          (ipa ? '/' + esc(ipa) + '/' : 'Dengarkan') +
          '</span></button>'
        );
      })
      .join('')}
    <label>Kecepatan<select id="pronunciationRate"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select></label>
    <small>IPA perkiraan · ˈ menandai tekanan utama</small></div>`
        : ''
    }
    </div>
    ${
      studyUI.showAnswer
        ? `<details class="sentence-step"><summary>Latihan bikin kalimat</summary>
    <p>Mulai dari satu kejadian nyata. Siapa yang melakukan apa?</p>
    <p lang="en">I teach Python. → I teach Python online. → I teach Python online every evening.</p>
    <p>Giliran lo. Baca contoh di kartu, lalu ubah satu detail seperti orang, tempat atau waktu. Pertahankan “${esc(card.term)}”.</p>
    <label>Kalimat lo<textarea rows="2" id="sentenceTry" data-term="${esc(card.term)}" placeholder="Mulai dari I, My students, atau We…"></textarea></label>
    <small id="sentenceHint" role="status">Cek frasa saja. Coba ucapkan hasilnya tanpa melihat kartu.</small>
    </details>`
        : ''
    }
    ${speak ? speakingPractice(card, cards) : ''}
    ${cardActions(saved, cards.length)}
    <details>
      <summary>Cara belajar & level</summary>
      <p>Coba 5 kartu sehari. Ucapkan jawaban sebelum membalik, lalu buat contoh baru.
      Simpan kata yang sulit supaya masuk Review. Kuis menilai bentuk di kartu, jadi sinonim lain bisa tetap masuk akal.</p>
      <p>B1–C2 adalah perkiraan tahap latihan untuk konteks ini. Slang mencakup bahasa santai dan idiom.
      Beberapa contoh menggabungkan kata tunggal dan frasa pasangannya.</p>
    </details>
    ${quizHistory(learningState().quizzes)}`,
  );
}

export { renderFlashcards };
