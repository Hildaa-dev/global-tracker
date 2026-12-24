import { annotationUI } from '../../models/core/runtime.js';
import { advice, topicAdvice } from '../../models/practice/resources.js';
import { topicsFrom } from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';

function studioMarkup(s) {
  return (
    '<div class="card section studio-shell"><div class="between"><div><h2>Study studio · coret soal</h2><p class="subtitle">Tulis di atas lembar soal pakai stylus, jari atau mouse. Jawaban tetap diisi di kolom tes.</p></div><button type="button" data-action="studio-toggle" class="secondary">' +
    (annotationUI.studioSession === s.id ? 'Tutup studio' : 'Buka studio') +
    '</button></div>' +
    (annotationUI.studioSession === s.id ? '<div id="studio-root"></div>' : '') +
    '</div>'
  );
}

function wrapSheet(ctx, text, max) {
  let lines = [],
    line = '';
  for (const w of text.split(/\s+/)) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > max && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  lines.push(line);
  return lines;
}

function paintStrokes({ c, W, H }, strokes, stroke) {
  c.clearRect(0, 0, W, H);
  for (const s of [...strokes, ...(stroke ? [stroke] : [])]) {
    if (!s.points?.length) continue;
    c.save();
    c.globalCompositeOperation = s.tool === 'erase' ? 'destination-out' : 'source-over';
    c.globalAlpha = s.tool === 'high' ? 0.3 : 1;
    c.strokeStyle = s.tool === 'high' ? s.color : '#000';
    if (s.tool !== 'high') c.strokeStyle = s.color;
    c.lineWidth = s.width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(...s.points[0]);
    if (s.points.length === 1) c.lineTo(s.points[0][0] + 0.2, s.points[0][1] + 0.2);
    else for (const p of s.points.slice(1)) c.lineTo(...p);
    c.stroke();
    c.restore();
  }
}

function quickReview(a, s) {
  if (!a.total)
    return (
      '<div class="note section"><strong>Catatan review:</strong> ' +
      esc(s.review || advice[s.skill]) +
      ' ' +
      (s.skill === 'Writing'
        ? 'Band Writing tidak otomatis: salin respons untuk feedback dengan rubrik.'
        : 'Gunakan rekaman untuk memeriksa pronunciation.') +
      '</div>'
    );
  const misses = (a.details || []).filter((x) => !x.correct),
    weak = topicsFrom(a)
      .filter((t) => t.correct < t.total)
      .slice(0, 2),
    q = misses.length ? s.questions[misses[0].i] : null;
  return (
    '<div class="card section quick-review"><h2>Catatan kecil mentor</h2><p>' +
    (misses.length
      ? '<strong>Prioritas:</strong> ' +
        esc(weak.map((x) => x.topic).join(' dan ')) +
        '. ' +
        esc(topicAdvice[weak[0]?.topic] || advice[s.skill])
      : 'Semua jawaban benar. Coba paket Hard lain dengan waktu terbatas untuk menguji transfer.') +
    '</p>' +
    (q
      ? '<p><strong>Contoh yang perlu dibenahi:</strong> ' +
        esc(q.prompt) +
        '<br><strong>Koreksi:</strong> ' +
        esc(q.answer.join(' / ')) +
        ' · ' +
        esc(q.explain) +
        '</p>'
      : '') +
    '<p><strong>Next:</strong> ' +
    (misses.length
      ? 'Review kesalahan hari ini, lakukan 5 contoh baru, dan uji ulang dalam 2–3 hari.'
      : 'Kerjakan set lain sebelum menggunakan ulang soal ini.') +
    '</p></div>'
  );
}

function renderWorksheet(root, pages, studioPage, studioColor, studioView, section, s) {
  root.innerHTML =
    '<div class="studio-tools"><div class="field"><label for="studio-page">Halaman worksheet</label><select id="studio-page">' +
    pages
      .map(
        (p, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === studioPage ? 'selected' : '') +
          '>' +
          esc(p.title) +
          '</option>',
      )
      .join('') +
    '</select></div><div class="studio-group"><button id="ink-pen" type="button">Pena</button><button id="ink-high" type="button">Highlighter</button><button id="ink-erase" type="button">Penghapus</button><input id="ink-color" aria-label="Warna pena" type="color" value="' +
    studioColor +
    '"><select id="ink-width" aria-label="Ketebalan"><option value="2">Tipis</option><option value="3" selected>Normal</option><option value="6">Tebal</option></select></div><div class="studio-group"><button id="ink-undo" type="button">Undo</button><button id="ink-clear" type="button">Bersihkan</button><button id="ink-export" type="button">PNG</button><button id="ink-view" type="button">' +
    (studioView ? 'Mode lihat ✓' : 'Mode tulis') +
    '</button><button id="ink-sync" type="button">Sinkronkan</button></div></div><p class="studio-status" id="ink-status" role="status">Membuka worksheet…</p><div class="studio-paper" id="studio-paper"><canvas id="ink-base" aria-hidden="true"></canvas><canvas id="ink-canvas" aria-label="Lembar anotasi untuk ' +
    esc(section.title) +
    '"></canvas></div><details class="studio-help"><summary>Cara iPad → MacBook</summary><ol><li>Buka URL deployment yang sama pada kedua perangkat dan gunakan kredensial pemilik yang sama.</li><li>Mulai paket yang sama, buka Study studio dan pilih halaman worksheet yang sama.</li><li>Di Mac pilih Mode lihat, di iPad pilih Mode tulis. Coretan disimpan ketika stylus diangkat; Mac memeriksa perubahan setiap 2 detik. Gunakan satu perangkat sebagai penulis agar tidak terjadi konflik.</li></ol><p>Alternatif Apple Sidecar: mirror layar Mac ke iPad jika stylus kompatibel. Sinkronisasi Site hanya untuk gambar coretan, bukan skor, jawaban atau tracker. Ekspor PNG untuk menyimpan lembar yang sudah dicoret.</p></details>';
  const base = root.querySelector('#ink-base'),
    canvas = root.querySelector('#ink-canvas'),
    ctx = base.getContext('2d'),
    c = canvas.getContext('2d'),
    W = 860;
  ctx.font = '19px system-ui';
  const rows = section.lines.flatMap((t) => (t ? wrapSheet(ctx, t, W - 84) : ['']));
  const H = Math.max(850, 140 + rows.length * 29 + 120);
  for (const el of [base, canvas]) {
    el.width = W;
    el.height = H;
  }
  const paper = root.querySelector('#studio-paper');
  paper.style.aspectRatio = W + ' / ' + H;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#244159';
  ctx.font = '600 20px system-ui';
  ctx.fillText(s.title.length > 70 ? s.title.slice(0, 70) + '…' : s.title, 40, 43);
  ctx.font = '700 26px system-ui';
  ctx.fillText(section.title, 40, 85);
  ctx.strokeStyle = '#d8e4ec';
  ctx.beginPath();
  ctx.moveTo(40, 105);
  ctx.lineTo(W - 40, 105);
  ctx.stroke();
  ctx.font = '19px system-ui';
  ctx.fillStyle = '#172b42';
  rows.forEach((l, i) => ctx.fillText(l, 42, 140 + i * 29));

  return { base, canvas, c, W, H };
}

function renderAnnotationHelp() {
  return '<summary>Mode lokal</summary><p>Coretan hanya tersimpan di browser ini. Ekspor PNG atau backup untuk memindahkan catatan. Gunakan deploy Worker + D1 untuk sinkronisasi antar perangkat.</p>';
}

export { paintStrokes, quickReview, renderAnnotationHelp, renderWorksheet, studioMarkup };
