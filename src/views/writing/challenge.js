import { learningState, savedWords } from '../../models/learning/store.js';
import { tokenize } from '../../models/listening/compare.js';
import { today } from '../../models/shared/date.js';
import { normalizeTerm, starterWords } from '../../models/vocabulary/catalog.js';
import { sentenceDraft } from '../../models/writing/challenge.js';
import { cues } from '../../models/writing/prompts.js';
import { learningButton, sectionCard } from '../learning/ui.js';
import { esc } from '../shared/dom.js';
import { sentenceFeedback } from './feedback.js';

function targetExample(d) {
  const item = savedWords().find((x) => normalizeTerm(x.term) === normalizeTerm(d.term)),
    p = starterWords.find((x) => normalizeTerm(x[0]) === normalizeTerm(d.term));
  const example = item?.example || (d.from92 === d.term && d.example92) || p?.[2],
    meaning = item?.meaning || (d.from92 === d.term && d.meaning92) || p?.[1];
  return (
    '<p><b>' +
    esc(d.term) +
    '</b>' +
    (meaning ? ' · ' + esc(meaning) : '') +
    '</p>' +
    (example ? '<p>' + esc(example) + '</p>' : '') +
    (d.term === 'a steady decline'
      ? 'Gunakan pola “a steady decline in + hal yang menurun”. Misalnya “Parents reported a steady decline in children’s screen time.”'
      : '')
  );
}

function renderWriting() {
  const d = sentenceDraft(),
    [cue, why, ex] = cues[d.cue];
  return (
    sectionCard(
      'Daily Sentence Challenge · ' + today(),
      `<div class="nFocus"><small>TEMA HARI INI</small><h2>${esc(d.topic)}</h2><p>Gunakan <b>${esc(d.term)}</b> setidaknya sekali. Kembangkan ide yang sama dalam tiga tahap.</p>${targetExample(d)}<details><summary>Contoh pola · ${cue}</summary><p>${ex}</p></details></div>
 ${['Tulis satu fakta atau pendapat sederhana.', 'Tambahkan ' + why + ' dengan “' + cue + '”.', 'Tulis versi akademik yang lebih spesifik.'].map((v, i) => `<label>${i + 1}. ${v}<textarea rows="2" maxlength="600" data-line="${i}">${esc(d.lines[i])}</textarea></label><div id="coach${i}">${sentenceFeedback(d, i)}</div>`).join('')}
 <p id="nHint" aria-live="polite">${sentenceHint(d)}</p>${learningButton('Simpan versi', 'finish', '', true)}<p>Feedback lokal memakai aturan grammar dan pilihan kata. Makna, ketepatan fakta, dan band IELTS tetap perlu ditinjau terpisah.</p>`,
    ) +
    sectionCard(
      'Arsip kalimat',
      Object.entries(learningState().days)
        .reverse()
        .flatMap(([day, j]) =>
          j.versions.map(
            (v, i) =>
              '<details><summary>' +
              esc(day + ' · ' + j.topic + ' · v' + (j.versions.length - i)) +
              '</summary><p>Target · ' +
              esc(v.term) +
              '</p>' +
              v.lines
                .map(
                  (l, i) =>
                    '<p>' +
                    esc(l) +
                    '</p>' +
                    (v.feedbackVersion
                      ? sentenceFeedback(
                          {
                            ...j,
                            term: v.term,
                            lines: v.lines,
                          },
                          i,
                        )
                      : ''),
                )
                .join('') +
              '</details>',
          ),
        )
        .join('') || '<p>Simpan versi pertama, lalu revisi dan bandingkan.</p>',
    )
  );
}

function sentenceHint(d) {
  const has = (s, t) =>
    (' ' + tokenize(s).join(' ') + ' ').includes(' ' + tokenize(t).join(' ') + ' ');
  return [
    has(d.lines.join(' '), d.term) ? 'Frasa ditemukan' : 'Coba pakai “' + d.term + '”',
    has(d.lines[1], cues[d.cue][0]) ? 'Pola ditemukan' : 'Cek pola kalimat kedua',
  ]
    .map(esc)
    .join(' · ');
}

export { renderWriting, sentenceHint };
