import { ipa, lab, lesson, lessons, phrase, entry, grade } from '../../models/studio/lab.js';
import { tokenize } from '../../models/listening/compare.js';
import { transcript } from '../../models/listening/transcripts.js';
import { esc, row, meter, options, field } from './common.js';

const btn = (a, t, v = '', main = false) =>
  `<button type="button" class="s-btn ${main ? 'main' : ''}" data-lab="${a}" data-value="${esc(v)}">${esc(t)}</button>`;
const toggle = (prop, label) =>
  `<label><input type="checkbox" data-option="${prop}" ${lab()[prop] ? 'checked' : ''}> ${label}</label>`;
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const next = () =>
  btn(
    'next',
    lab().index + 1 < lesson().segments.length
      ? 'Berikutnya →'
      : lab().video === lessons().length - 1
        ? 'Kembali ke video pertama'
        : 'Video berikutnya →',
    '',
    true,
  );
export function lines() {
  const s = lab(),
    shadow = s.mode === 'shadow',
    list = lesson().segments;
  const done = list.filter((_, i) => entry(i).done).length;
  return `<div class="lab-heading"><strong>Transkrip</strong><span>${done}/${list.length} · ${Math.round((done * 100) / list.length)}%</span></div>${meter(done, list.length)}
 <div class="lab-lines">${list
   .map(([a, , en, id], i) => {
     const visible = shadow || (entry(i).done && (i !== s.index || grade().correct));
     return `<button type="button" data-lab="jump" data-value="${i}" aria-current="${s.index === i}"><small>#${i + 1} · ${clock(a)} ${entry(i).done ? '✓' : ''}</small>${
       visible
         ? esc(en)
         : tokenize(en)
             .map(() => '•••')
             .join(' ')
     }${visible && s.translate ? `<em>${esc(id)}</em>` : ''}</button>`;
   })
   .join('')}</div>`;
}
export function feedback(check = false) {
  const e = entry(),
    s = lab(),
    { words, miss, extra, correct, score } = grade();
  const chips = words
    .map((w, i) => {
      const hint = e.hints.includes(i);
      if (!miss.includes(i) || hint)
        return `<span class="${hint ? 'hint' : 'hit'}">${esc(w)}</span>`;
      const mask =
        s.degree === 'Sulit'
          ? '•••'
          : (s.degree === 'Mudah' ? w[0] : '') +
            '•'.repeat(Math.max(1, w.length - (s.degree === 'Mudah' ? 1 : 0)));
      return `<button type="button" data-lab="hint" data-value="${i}" aria-label="Buka kata ${i + 1}">${esc(mask)}</button>`;
    })
    .join('');
  return `<div class="lab-chips">${chips}</div><p role="status">${correct ? 'Benar · ' : ''}${score}%${extra.length ? ' · Cek lagi “' + esc(extra.join(' ')) + '”' : ''}${check && miss.length ? ' · ' + miss.length + ' kata belum cocok' : ''}</p>${correct && s.translate ? `<p>${esc(phrase()[3])}</p>` : ''}`;
}
export function pronunciation() {
  const [, , en, id] = phrase(),
    s = lab();
  return `<div class="lab-sounds" lang="en">${en
    .split(/\s+/)
    .map(
      (word) =>
        `<span>${esc(word)}${
          s.ipa
            ? `<small>/${esc(
                tokenize(word)
                  .map((w) => ipa[w])
                  .join(' '),
              )}/</small>`
            : ''
        }</span>`,
    )
    .join('')}</div>${s.translate ? `<p>${esc(id)}</p>` : ''}`;
}
function shadowPane() {
  return `<div id="labSounds">${pronunciation()}</div>
 ${row(toggle('ipa', 'IPA (perkiraan)'), btn('record', '● Rekam'), btn('listen', 'Putar rekaman'))}
 <audio id="labAudio" controls hidden></audio>
 <p class="small muted" id="labMic" role="status">Tirukan intonasinya. Rekaman maksimal 30 detik dan hilang saat pindah penggalan.</p>
 ${row(btn('finish', entry().done ? '✓ Selesai' : 'Tandai selesai'), next())}`;
}
function dictPane() {
  const s = lab();
  return `<section>${row(`<select id="labDegree" aria-label="Petunjuk kata">${options(['Mudah', 'Normal', 'Sulit'], s.degree)}</select>`)}
 ${field('Ketik yang lo dengar', 'labInput', entry().text, 'Enter untuk periksa', 400)}
 <div id="labFeedback">${feedback()}</div>
 <p class="small muted">Ketuk titik untuk membuka kata. Kata yang dibuka tidak mendapat poin.</p>
 ${row(btn('all', 'Buka semua kata'), btn('reset', 'Coba lagi'))}
 ${row(btn('check', 'Periksa'), next())}</section>`;
}
export function labView(tabs) {
  const s = lab(),
    v = lesson(),
    [start, end] = phrase(),
    shadow = s.mode === 'shadow';
  const href = `https://www.youtube.com/watch?v=${v.id}&t=${Math.floor(start)}s`;
  const src = `https://www.youtube-nocookie.com/embed/${v.id}?enablejsapi=1&playsinline=1&start=${Math.floor(start)}&end=${Math.ceil(end)}&origin=${encodeURIComponent(globalThis.location?.origin ?? '')}`;
  return `<section class="s-paper" id="clipLab">${tabs}
 <div class="lab-picker">${row(...['B1', 'B2', 'C1'].map((l) => btn('level', l, l, s.level === l)))}
 <select id="labLesson" aria-label="Video latihan">${options(
   lessons().map((item, i) => [i, `${i + 1}. ${item.title}`]),
   s.video,
 )}</select></div>
 <p class="small muted">${esc(v.channel)} · Level perkiraan · Penggalan ${s.index + 1}/${v.segments.length} · ${clock(start)}–${clock(end)}</p>
 ${row(toggle('show', 'Transkrip'), toggle('translate', 'Terjemahan'), toggle('wide', 'Perbesar video'), ...(shadow ? [] : [toggle('hide', 'Sembunyikan media')]))}
 <div class="lab-grid ${shadow ? 'shadow' : ''}" data-wide="${!!s.wide}" data-hide="${!!s.hide && !shadow}" data-show="${s.show}">
 <section class="lab-media"><iframe id="labPlayer" title="${esc(v.title)}" src="${esc(src)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
 ${row(
   btn('play', '▶ Mulai', '', true),
   btn('pause', 'Jeda'),
   btn('play', '↻ Ulang'),
   `<select id="labSpeed" aria-label="Kecepatan">${options(
     [0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => [x, x + '×']),
     s.speed,
   )}</select>`,
 )}
 ${row(toggle('auto', 'Berhenti otomatis'), btn('jump', '← Sebelumnya', Math.max(0, s.index - 1)))}
 <small role="status" id="labStatus"></small>
 ${shadow ? shadowPane() : ''}
 <div class="lab-links"><a href="${href}" target="_blank" rel="noopener">YouTube ↗</a><a href="${esc(transcript(v.id).source)}" target="_blank" rel="noopener">Sumber subtitle ↗</a></div>
 </section>${shadow ? '' : dictPane()}<aside id="labLines">${lines()}</aside></div></section>`;
}
