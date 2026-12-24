import { esc } from '../shared/dom.js';

function wordBody(w) {
  return (
    '<p>' +
    esc(w.meaning) +
    '</p>' +
    (w.example ? '<blockquote>' + esc(w.example) + '</blockquote>' : '') +
    [w.pattern, w.syn, w.source]
      .map((x, i) =>
        x ? '<small>' + ['Pola', 'Sinonim', 'Sumber'][i] + ' · ' + esc(x) + '</small>' : '',
      )
      .join('')
  );
}

export { wordBody };
