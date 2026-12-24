import { getTopic } from '../../models/practice/diagnostics.js';
import {
  category,
  filled,
  getEvidence,
  grammarContrast,
  grammarRule,
  listenReason,
  readingReason,
} from '../../models/practice/explanations.js';
import { link } from './diagnostics.js';
import { esc } from '../shared/dom.js';

function explainAnswer(a, s, q, i, d) {
  const original = String(
    q.explain ||
      (q.answer.includes('Not Given')
        ? 'Tidak ada informasi yang cukup untuk menentukan True/False.'
        : 'Lihat jawaban benar dan konteks soal.'),
  );
  if (d.correct !== false) return '<p class="muted">' + esc(original) + '</p>';
  const info = getEvidence(s, q),
    u = String(d.answer || '').trim(),
    cat = category(q);
  let why,
    rule,
    example = '',
    specific = info.why || original;
  if (s.skill === 'Grammar') {
    why = grammarContrast(q, u);
    const r = grammarRule(q);
    rule = r[0];
    example =
      '<div class="gt5-example"><strong>Bandingkan kalimat</strong><p class="gt5-wrong">' +
      esc(u ? filled(q.prompt, u) : '(kosong)') +
      '</p><p class="gt5-right">' +
      esc(filled(q.prompt, q.answer[0])) +
      '</p></div><p><strong>Contoh lain:</strong> ' +
      esc(r[1]) +
      ' — ' +
      esc(r[2]) +
      '</p>';
  } else if (s.skill === 'Reading') {
    [why, rule] = readingReason(q, d, info);
  } else {
    [why, rule] = listenReason(q, d, info);
  }
  const [label, url, drill] = getTopic(s.skill, cat, s.level);
  const evidence = info.evidence
    ? '<div class="gt5-evidence"><strong>' +
      esc(info.verified ? 'Bukti dari materi asli' : 'Kutipan terkait · periksa konteks') +
      ' · ' +
      esc(info.scope || '') +
      ' ' +
      esc(info.label || '') +
      '</strong><p>' +
      esc(info.evidence) +
      '</p></div>'
    : '';
  const note =
    !info.evidence && s.skill !== 'Grammar' && q.answer[0] !== 'Not Given'
      ? '<p class="small muted">Tidak ada kutipan yang bisa ditetapkan dengan yakin. Cocokkan dengan bacaan/transkrip lengkap dan kunci soal.</p>'
      : '';
  return (
    '<p class="gt5-wrong"><strong>Kenapa salah:</strong> ' +
    esc(why) +
    '</p><details class="gt5-detail" open><summary>Bedah jawaban & cara memperbaiki</summary><div class="gt5-detail-body"><p><strong>Alasan jawaban benar:</strong> ' +
    esc(specific) +
    '</p>' +
    (info.why && info.why !== original
      ? '<p class="small muted">Catatan kunci asli: ' + esc(original) + '</p>'
      : '') +
    evidence +
    note +
    example +
    '<p><strong>Aturan / strategi:</strong> ' +
    esc(rule) +
    '</p><p><strong>Latihan perbaikan:</strong> ' +
    esc(drill) +
    '</p><div class="row">' +
    link(label, url) +
    '</div></div></details>'
  );
}

export { explainAnswer };
