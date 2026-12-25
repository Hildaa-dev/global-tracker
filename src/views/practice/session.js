import { practiceSelection } from '../../models/core/runtime.js';
import { wordCount } from '../../models/practice/scoring.js';
import { draftFor, getSet } from '../../models/practice/session.js';
import { elapsed, timerText } from '../../models/practice/timer.js';
import { audioHtml, practiceBank } from '../listening/playback.js';
import { $, esc } from '../shared/dom.js';
import { action, field, numInput, sectionHead, textField } from '../shared/ui.js';
import { studioMarkup } from './annotations.js';
import { passageHtml } from './components.js';

function tableHtml(s) {
  return s.table
    ? '<div class="table-wrap"><table><thead><tr>' +
        s.table.headers.map((h) => '<th>' + esc(h) + '</th>').join('') +
        '</tr></thead><tbody>' +
        s.table.rows
          .map((row) => '<tr>' + row.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>')
          .join('') +
        '</tbody></table></div>'
    : '';
}

function practiceTest(s) {
  if (!s) return practiceBank();
  const d = draftFor(s.id);
  const count = Object.values(d.answers || {}).filter((x) => String(x).trim()).length;
  return (
    '<div class="page-head"><div><div class="overline">' +
    esc(s.skill) +
    ' · ' +
    esc(s.level) +
    '</div><h1>' +
    esc(s.title) +
    '</h1><p class="subtitle">Jawaban tersimpan sebagai draft. Timer berhenti saat lo keluar atau berpindah aplikasi. Lanjutkan saat siap.</p></div>' +
    action('Simpan & kembali', 'pview', 'secondary', 'bank') +
    '</div><div class="card practice-timer between"><div><label>Waktu tersisa</label><strong id="practice-clock">' +
    timerText(Math.max(0, s.minutes * 60 - elapsed(d))) +
    '</strong><small id="practice-timer-status" class="muted">Timer dijeda</small></div><div><label>Progres</label><strong id="practice-counter">' +
    (s.questions ? count + '/' + s.questions.length + ' terisi' : wordCount(d.text) + ' kata') +
    '</strong></div>' +
    '<div class="timer-actions"><button id="practice-timer-toggle" class="secondary" data-action="ptoggle" aria-pressed="true">Lanjutkan timer</button>' +
    action('Reset waktu', 'ptimerreset', 'link-button') +
    action('Kumpulkan jawaban', 'psubmit', 'primary', s.id) +
    '</div></div>' +
    (d.timerMigrated
      ? '<div class="note section">Timer draft lama dikembalikan ke waktu awal karena durasi saat website ditutup tidak dapat dipisahkan. Jawaban lo tetap tersimpan.</div>'
      : '') +
    studioMarkup(s) +
    (s.questions
      ? '<div class="' +
        (s.passage ? 'practice-test-layout' : '') +
        '">' +
        passageHtml(s) +
        '<div>' +
        (s.audio ? audioHtml(s, d) : '') +
        '<div class="card section">' +
        sectionHead(
          'Questions',
          s.skill === 'Grammar'
            ? 'Choose the best answer.'
            : 'Answer in English. Follow the word limit for each item.',
        ) +
        s.questions
          .map(
            (q, i) =>
              '<fieldset class="question"><legend><span>' +
              (i + 1) +
              '.</span> ' +
              esc(q.prompt) +
              '</legend>' +
              (q.options
                ? '<div class="q-options">' +
                  q.options
                    .map(
                      (o) =>
                        '<label><input type="radio" name="q-' +
                        i +
                        '" data-answer="' +
                        i +
                        '" value="' +
                        esc(o) +
                        '" ' +
                        (d.answers[i] === o ? 'checked' : '') +
                        '> <span>' +
                        esc(o) +
                        '</span></label>',
                    )
                    .join('') +
                  '</div>'
                : '<input type="text" style="width:' +
                  (q.answer?.[0]?.trim().split(/\s+/).length === 1 ? '16ch' : '32ch') +
                  ';max-width:100%" aria-label="Jawaban soal ' +
                  (i + 1) +
                  '" data-answer="' +
                  i +
                  '" value="' +
                  esc(d.answers[i] ?? '') +
                  '" placeholder="Your answer" autocomplete="off">') +
              '</fieldset>',
          )
          .join('') +
        '</div></div></div>'
      : '<div class="card section"><h2>Prompt</h2>' +
        (s.prompt
          ? '<p class="practice-prompt">' + esc(s.prompt) + '</p>' + tableHtml(s)
          : s.parts
              .map(
                ([part, p]) =>
                  '<div class="speaking-part"><h3>' +
                  esc(part) +
                  '</h3><p>' +
                  esc(p) +
                  '</p></div>',
              )
              .join('')) +
        '<div class="field" style="margin-top:16px"><label for="practice-text">' +
        (s.skill === 'Writing'
          ? 'Tulis jawaban di sini'
          : 'Tempel transkrip, catatan jawaban atau tautan rekaman pribadi') +
        '</label><textarea id="practice-text" data-ptext rows="12" placeholder="' +
        (s.skill === 'Writing'
          ? 'Write your answer in English…'
          : 'Speak aloud first; review your recording and add notes…') +
        '">' +
        esc(d.text) +
        '</textarea><p class="small muted" id="word-info">' +
        wordCount(d.text) +
        ' kata' +
        (s.minWords
          ? ' · minimum ' + s.minWords + ' kata'
          : ' · kualitas pelafalan perlu rekaman dan feedback') +
        '</p></div><div class="check-list" style="margin-top:14px"><h3>Checklist review mandiri</h3>' +
        s.checklist
          .map(
            (x, i) =>
              '<label class="check-label"><input type="checkbox" class="check" data-pcheck="' +
              i +
              '" ' +
              (d.checks[i] ? 'checked' : '') +
              '>' +
              esc(x) +
              '</label>',
          )
          .join('') +
        '</div></div>') +
    '<div class="row section">' +
    action('Kumpulkan jawaban', 'psubmit', 'primary', s.id) +
    action('Simpan & kembali', 'pview', 'secondary', 'bank') +
    '</div>'
  );
}

function refreshPracticeCounter() {
  if (!practiceSelection.activeSet) return;
  const s = getSet(practiceSelection.activeSet),
    d = draftFor(practiceSelection.activeSet),
    el = $('#practice-counter'),
    w = $('#word-info');
  if (el)
    el.textContent = s.questions
      ? Object.values(d.answers).filter((x) => String(x).trim()).length +
        '/' +
        s.questions.length +
        ' terisi'
      : wordCount(d.text) + ' kata';
  if (w)
    w.textContent =
      wordCount(d.text) +
      ' kata' +
      (s.minWords
        ? ' · minimum ' + s.minWords + ' kata'
        : ' · kualitas pelafalan perlu rekaman dan feedback');
}

function renderFeedbackModalFields(a, keys) {
  return (
    '<div class="form-grid">' +
    field(
      'Sumber penilaian',
      'source',
      a.source || '',
      'Tutor / ChatGPT / self-review',
      'text',
      'span2',
    ) +
    keys
      .map(
        (k, i) =>
          '<div class="field"><label for="f-k' +
          i +
          '">' +
          esc(k) +
          ' (band opsional)</label>' +
          numInput('k' + i, a.rubric?.[k] ?? '', 0, 9, 0.5) +
          '</div>',
      )
      .join('') +
    textField(
      'Feedback',
      'feedback',
      a.feedback || '',
      'Kekuatan, kelemahan dan contoh perbaikan',
      'span2',
    ) +
    textField('Langkah berikutnya', 'next', a.next || '', 'Target latihan berikutnya', 'span2') +
    '</div>'
  );
}

function renderCopyFeedbackFields(prompt) {
  return '<textarea rows="12" readonly aria-label="Prompt feedback">' + esc(prompt) + '</textarea>';
}

function renderAddErrorFromAttemptFields(q, a, idx) {
  return (
    '<div class="form-stack">' +
    textField(
      'Soal dan jawaban lo',
      'original',
      q.prompt + '\nJawaban: ' + (a.details[idx].answer || '(kosong)'),
    ) +
    textField('Koreksi', 'corrected', q.answer[0]) +
    textField('Aturan', 'rule', q.explain) +
    textField('Kalimat baru', 'example', '') +
    '</div>'
  );
}

export {
  practiceTest,
  refreshPracticeCounter,
  renderAddErrorFromAttemptFields,
  renderCopyFeedbackFields,
  renderFeedbackModalFields,
};
