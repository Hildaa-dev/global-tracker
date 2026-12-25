import { studyUI } from '../../models/core/runtime.js';
import { savedWords } from '../../models/learning/store.js';
import { deck, normalizeTerm, starterWords } from '../../models/vocabulary/catalog.js';
import { learningButton, sectionCard } from '../learning/ui.js';
import { esc } from '../shared/dom.js';
import { wordBody } from './word.js';

function renderQuiz() {
  const q = studyUI.quiz,
    w = q.items[q.i];
  if (!w) {
    const wrong = q.results.filter((z) => !z.ok);
    return sectionCard(
      'Hasil kuis · ' + (q.results.length - wrong.length) + '/' + q.results.length,
      (wrong.length
        ? '<p>Ulangi kata yang masih tertukar.</p>'
        : '<p>Semua tepat. Coba pakai satu kata di kalimat lo sendiri.</p>') +
        wrong
          .map(
            (z) =>
              '<article><b>' +
              esc(z.w.term) +
              '</b><p>' +
              esc(z.w.meaning) +
              '</p><small>Jawaban lo · ' +
              esc(z.user) +
              '</small></article>',
          )
          .join('') +
        '<div class="row">' +
        (wrong.length
          ? learningButton('Ulangi yang salah', 'retry', '', true)
          : learningButton('Kuis lagi', 'quiz', '', true)) +
        learningButton('Kembali ke kartu', 'cards') +
        '</div>',
    );
  }
  return sectionCard(
    'Kuis · ' + (q.i + 1) + ' dari ' + q.items.length,
    '<div class="quiz-exit"><button type="button" data-nine="cards" data-key="">× Keluar dari kuis</button></div><p>' +
      (q.typed
        ? 'Ketik kata atau frasa Inggris sesuai kartu.'
        : 'Pilih arti yang sesuai dengan kartu lo.') +
      '</p><div class="nFocus"><h2>' +
      esc(q.prompt) +
      '</h2>' +
      (q.typed
        ? '<small>Petunjuk · ' +
          esc(w.meaning) +
          ' · ' +
          w.term.trim().split(/\s+/).length +
          ' kata</small>'
        : savedWords().filter((x) => normalizeTerm(x.term) === normalizeTerm(w.term)).length > 1
          ? '<small>' + esc(w.example || w.source || '') + '</small>'
          : '') +
      '</div>' +
      (q.response
        ? '<article role="status"><strong>' +
          (q.response.ok ? 'Tepat!' : 'Belum tepat · ' + esc(q.answer)) +
          '</strong><p>Jawaban lo · ' +
          esc(q.response.user) +
          '</p>' +
          wordBody(w) +
          (!q.typed && !q.response.ok
            ? '<small>' +
              esc(q.response.user) +
              ' cocok dengan “' +
              esc(
                [
                  ...deck(),
                  ...savedWords(),
                  ...starterWords.map(([term, meaning]) => ({
                    term,
                    meaning,
                  })),
                ].find((x) => x.meaning === q.response.user)?.term,
              ) +
              '”.</small>'
            : '') +
          '</article>' +
          learningButton(
            q.i + 1 === q.items.length ? 'Lihat hasil' : 'Soal berikutnya',
            'nextQ',
            '',
            true,
          )
        : q.typed
          ? '<input style="width:' +
            (w.term.includes(' ') ? 32 : 16) +
            'ch;max-width:100%" id="qWrite" placeholder="Ketik jawaban…" aria-label="Jawaban kuis" autocomplete="off" spellcheck="false">' +
            learningButton('Periksa', 'answer', 'write', true)
          : q.options.map((x, i) => learningButton(x, 'answer', i)).join('')),
  );
}

export { renderQuiz };
