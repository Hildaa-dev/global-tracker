import { advice, topicAdvice } from '../../models/practice/resources.js';
import { wordCount } from '../../models/practice/scoring.js';
import { getSet, rubricKeys, topicsFrom } from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';
import { action, badge, bar, sectionHead } from '../shared/ui.js';
import { priority } from './adaptive.js';
import { quickReview } from './annotations.js';
import { passageHtml } from './components.js';
import { resultPanel } from './diagnostics.js';
import { practiceHistory } from './history.js';
import { renderAnswerExplanation } from './lessons.js';

function attemptResult(a) {
  if (!a) return practiceHistory();
  const s = getSet(a.set);
  if (!s) return practiceHistory();
  return (
    '<div class="page-head"><div><div class="overline">HASIL LATIHAN · ' +
    esc(s.level) +
    '</div><h1>' +
    esc(s.title) +
    '</h1><p class="subtitle">' +
    esc(a.date) +
    ' · ' +
    a.minutes +
    ' menit · ' +
    esc(s.skill) +
    '</p></div>' +
    action('Semua hasil', 'pview', 'secondary', 'history') +
    '</div>' +
    quickReview(a, s) +
    (a.total
      ? '<div class="card section practice-result-hero"><div><label>Skor mini-test</label><strong>' +
        a.correct +
        ' / ' +
        a.total +
        '</strong><p class="subtitle">' +
        Math.round((a.correct / a.total) * 100) +
        '% benar · bukan band IELTS resmi.</p>' +
        bar(a.correct, a.total) +
        '</div><div><h3>' +
        (a.correct / a.total >= 0.8
          ? 'Pertahankan & naikkan kesulitan'
          : a.correct / a.total >= 0.6
            ? 'Perlu latihan terarah'
            : 'Prioritaskan fondasi skill ini') +
        '</h3><p>' +
        esc(advice[s.skill]) +
        '</p></div></div>' +
        '<div class="card section">' +
        sectionHead(
          'Subskill yang perlu ditingkatkan',
          'Urutan dari akurasi terendah. Jumlah soal kecil, gunakan sebagai indikasi awal.',
        ) +
        '<div class="practice-topics">' +
        topicsFrom(a)
          .map(
            (t) =>
              '<div><div class="between"><strong>' +
              esc(t.topic) +
              '</strong><span>' +
              t.correct +
              '/' +
              t.total +
              ' benar</span></div>' +
              bar(t.correct, t.total) +
              (t.correct < t.total
                ? '<p class="small muted">' + esc(topicAdvice[t.topic] || advice[s.skill]) + '</p>'
                : '') +
              '</div>',
          )
          .join('') +
        '</div></div>' +
        '<div class="card section">' +
        sectionHead(
          'Review jawaban & pembahasan',
          'Setiap jawaban salah dilengkapi alasan, bukti atau aturan, contoh, dan latihan perbaikan.',
          '<div class="row">' +
            action('Buka semua', 'gt5-expand', 'secondary') +
            action('Tutup semua', 'gt5-collapse', 'secondary') +
            '</div>',
        ) +
        s.questions
          .map((q, i) => {
            const d = a.details?.[i] || {
              answer: a.answers?.[i] ?? '',
              correct: null,
            };
            return (
              '<div class="question-result"><div class="between"><strong>' +
              (i + 1) +
              '. ' +
              esc(q.prompt) +
              '</strong>' +
              badge(
                d.correct === null ? 'Detail belum tersedia' : d.correct ? 'Benar' : 'Salah',
                d.correct ? 'teal' : d.correct === null ? 'blue' : 'red',
              ) +
              '</div><p>Jawaban lo: <strong>' +
              esc(d.answer || '(kosong)') +
              '</strong></p><p>Jawaban benar: <strong>' +
              esc(q.answer.join(' / ')) +
              '</strong></p>' +
              renderAnswerExplanation(a, s, q, i, d) +
              (s.skill === 'Grammar' && d.correct === false
                ? action('Catat ke error log', 'padd-error', 'secondary', a.id + '|' + i)
                : '') +
              '</div>'
            );
          })
          .join('') +
        '</div>' +
        (s.audio
          ? '<div class="card section"><details><summary><strong>Transkrip Listening · review setelah tes</strong></summary><p class="practice-prompt">' +
            esc(s.audio) +
            '</p></details></div>'
          : '') +
        (s.passage ? passageHtml(s) : '')
      : '<div class="card section">' +
        sectionHead(
          'Respons latihan tersimpan',
          'Tidak ada band otomatis untuk Writing/Speaking. Checklist dan jumlah kata hanya pemeriksaan awal.',
        ) +
        '<p><strong>' +
        wordCount(a.text) +
        ' kata</strong>' +
        (s.minWords
          ? wordCount(a.text) < s.minWords
            ? ' · di bawah minimum ' + s.minWords + ' kata'
            : ' · mencapai minimum ' + s.minWords + ' kata'
          : '') +
        ' · ' +
        a.checks.filter(Boolean).length +
        '/' +
        s.checklist.length +
        ' checklist selesai</p><div class="practice-prompt">' +
        esc(a.text || '(Checklist tanpa transkrip)') +
        '</div><div class="check-list">' +
        s.checklist
          .map((x, i) => '<p>' + (a.checks[i] ? '✓' : '○') + ' ' + esc(x) + '</p>')
          .join('') +
        '</div></div><div class="card section">' +
        sectionHead(
          'Feedback dan rubrik',
          'Salin respons untuk dibahas bersama ChatGPT atau tutor. Masukkan hasil penilaian aktual di sini.',
          action('Salin untuk feedback', 'pcopy', 'primary', a.id),
        ) +
        (a.rubric
          ? '<div class="practice-score-strip">' +
            rubricKeys(s)
              .map(
                (k) =>
                  '<div><label>' +
                  esc(k) +
                  '</label><strong>' +
                  esc(
                    a.rubric[k] !== '' && a.rubric[k] != null
                      ? Number(a.rubric[k]).toFixed(1)
                      : '—',
                  ) +
                  '</strong></div>',
              )
              .join('') +
            '</div><p class="practice-prompt">' +
            esc(a.feedback || '') +
            '</p><p><strong>Prioritas:</strong> ' +
            esc(a.next || 'Belum diisi') +
            '</p><small class="muted">Sumber: ' +
            esc(a.source || 'Tidak disebutkan') +
            '</small>'
          : '<p class="muted">Belum ada feedback penilai. Gunakan rubrik resmi dan, untuk Speaking, rekaman audio agar pelafalan dapat dinilai.</p>') +
        '<div class="row" style="margin-top:12px">' +
        action('Isi / edit feedback', 'pfeedback', 'secondary', a.id) +
        '</div></div>') +
    '<div class="row section">' +
    action('Ulangi latihan', 'pstart', 'primary', s.id) +
    action('Lihat kelemahan semua skill', 'pview', 'secondary', 'history') +
    action('Materi belajar', 'goresources') +
    '</div>'
  );
}

function resultWithDiagnostics(a) {
  const html = attemptResult(a),
    s = a && getSet(a.set);
  return s ? html + resultPanel(a, s) : html;
}

function practiceResult(a) {
  const html = resultWithDiagnostics(a),
    s = a && getSet(a.set);
  if (!s) return html;
  const panel = priority(a, s);
  if (!panel) return html;
  const marker =
    '<div class="card section">' +
    sectionHead(
      'Subskill yang perlu ditingkatkan',
      'Urutan dari akurasi terendah. Jumlah soal kecil, gunakan sebagai indikasi awal.',
    );
  return html.includes(marker) ? html.replace(marker, panel + marker) : html + panel;
}

export { practiceResult };
