import { esc } from '../shared/dom.js';
import { questionAudio } from '../listening/questionAudio.js';
export function questionsView(s, d) {
  return s.questions
    .map(
      (q, i) =>
        '<fieldset class="question"><legend><span>' +
        (i + 1) +
        '.</span> ' +
        esc(q.prompt) +
        '</legend>' +
        questionAudio(s, i + 1) +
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
    .join('');
}
