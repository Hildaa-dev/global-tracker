import { studyUI } from '../../models/core/runtime.js';
import { learningState, savedWords } from '../../models/learning/store.js';
import { today } from '../../models/shared/date.js';
import {
  flipCard,
  moveCard,
  rateSpeaking,
  reviewCard,
  saveToCollection,
  selectCard,
} from '../../models/vocabulary/cards.js';
import {
  activeCard,
  catalogPreferences,
  deck,
  normalizeTerm,
} from '../../models/vocabulary/catalog.js';
import { prepareQuestion, recordQuizAnswer, startQuiz } from '../../models/vocabulary/quiz.js';
import { sentenceDraft } from '../../models/writing/challenge.js';
import { $ } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';

function resetDeck() {
  selectCard(null);
  studyUI.quiz = null;
  save(false);
  render();
}

function answerQuiz(optionIndex) {
  const quiz = studyUI.quiz;
  if (!quiz || quiz.response) return;
  const answer = quiz.typed ? $('#qWrite').value.trim() : quiz.options[optionIndex];
  if (!answer) return toast('Ketik jawaban dulu.');
  const complete = recordQuizAnswer(quiz, answer, learningState(), today());
  if (complete) save(false);
  render();
}

function writeWithCard(card) {
  Object.assign(sentenceDraft(), {
    term: card.term,
    example92: card.example,
    meaning92: card.meaning,
    from92: card.term,
  });
  save(false);
  studyUI.activePane = 4;
  go('lab9');
}

// Keep the existing data-nine tokens so saved exercises and the current UI stay compatible.
function cardAction(action, key) {
  const quiz = studyUI.quiz;
  switch (action) {
    case 'browse':
    case 'mine':
      studyUI.personalDeck = action === 'mine';
      studyUI.collectionFilter = '';
      studyUI.searchQuery = '';
      resetDeck();
      return true;
    case 'lookup':
    case 'reset92':
      studyUI.searchQuery = action === 'lookup' ? normalizeTerm($('#find92').value) : '';
      Object.assign(catalogPreferences(), { lv: '', cat: '', kind: '' });
      resetDeck();
      return true;
    case 'direction':
      catalogPreferences().mode = key;
      resetDeck();
      return true;
    case 'quiz':
    case 'fill92':
      startQuiz(deck(), action === 'fill92');
      break;
    case 'cards':
      studyUI.quiz = null;
      studyUI.showAnswer = false;
      studyUI.revealedWordId = false;
      break;
    case 'retry':
      startQuiz(quiz.results.filter((result) => !result.ok).map((result) => result.w));
      break;
    case 'nextQ':
      if (!quiz?.response) return true;
      quiz.i++;
      if (quiz.items[quiz.i]) prepareQuestion();
      break;
    case 'answer':
      answerQuiz(key);
      return true;
    case 'turn':
      flipCard(activeCard(deck()));
      render();
      document.querySelector('.fc9')?.focus({ preventScroll: true });
      return true;
    case 'move':
      moveCard(deck(), Number(key));
      save(false);
      break;
    case 'random92': {
      const cards = deck();
      selectCard(cards[Math.floor(Math.random() * cards.length)]);
      save(false);
      break;
    }
    case 'keep92':
      saveToCollection(activeCard(deck()));
      save(false);
      render();
      toast('Masuk koleksi dan jadwal review.');
      return true;
    case 'speakYes':
    case 'speakNo': {
      const cards = deck();
      rateSpeaking(activeCard(cards), action === 'speakYes');
      moveCard(cards, 1);
      save(false);
      break;
    }
    case 'remember':
    case 'forget': {
      const word = savedWords().find((entry) => entry.id === key);
      if (!reviewCard(word, action === 'remember')) return true;
      save(false);
      break;
    }
    case 'sentence92':
      writeWithCard(activeCard(deck()));
      return true;
    default:
      return false;
  }
  render();
  return true;
}

function initVocabularyActions() {
  document.addEventListener('input', ({ target }) => {
    if (target.id !== 'sentenceTry') return;
    const clean = (s) =>
      ' ' +
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim() +
      ' ';
    const text = clean(target.value),
      term = clean(target.dataset.term);
    $('#sentenceHint').textContent = !text.includes(term)
      ? 'Coba masukkan frasa persis seperti di kartu.'
      : text === term
        ? 'Tambahkan siapa atau kapan.'
        : 'Frasa ditemukan. Cek sendiri subjek dan kata kerja, lalu ucapkan tanpa melihat contoh.';
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pronounce]');
    if (!button) return;
    if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance)
      return toast('Audio pengucapan tidak tersedia di browser ini.');
    const lang = button.dataset.pronounce;
    const utterance = new SpeechSynthesisUtterance(button.dataset.term);
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    utterance.lang = lang;
    if (voice) utterance.voice = voice;
    else toast('Voice aksen pilihan belum tersedia; browser akan mencoba voice bawaan.');
    utterance.rate = Number($('#pronunciationRate')?.value || 1);
    utterance.onerror = () => toast('Audio belum bisa diputar.');
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  });
  document.addEventListener('change', ({ target }) => {
    const filter = target.dataset.pick;
    if (!['lv', 'cat', 'kind'].includes(filter)) return;
    catalogPreferences()[filter] = target.value;
    studyUI.searchQuery = '';
    resetDeck();
  });
  document.addEventListener('keydown', (event) => {
    if (
      event.repeat ||
      event.shiftKey ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.key !== 'Enter' ||
      event.isComposing
    )
      return;
    const field = event.target.id;
    if (field !== 'qWrite' && field !== 'find92') return;
    event.preventDefault();
    if (field === 'qWrite') answerQuiz('write');
    else cardAction('lookup');
  });
}
export { cardAction, initVocabularyActions };
