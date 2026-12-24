import { getTopic, getWeak, rubric, writingFlags } from '../../models/practice/diagnostics.js';
import { nextSet } from '../../models/practice/packs.js';
import { wordCount } from '../../models/practice/scoring.js';
import { getSet, latestRubric, recentAttempts } from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';
import { action } from '../shared/ui.js';

const link = (label, url) =>
  '<a class="secondary resource-link" href="' +
  esc(url) +
  '" target="_blank" rel="noopener noreferrer">' +
  esc(label) +
  '</a>';

function adviceRow(skill, topic, level, heading, current) {
  const [label, url, drill] = getTopic(skill, topic, level);
  const next = nextSet(skill, topic, current, level) || nextSet(skill, null, current, level);
  return (
    '<div class="gt-coach-item"><h3>' +
    esc(heading || topic) +
    '</h3><p>' +
    esc(drill) +
    '</p><div class="row">' +
    link(label, url) +
    (next ? action('Latihan terkait', 'pstart', 'secondary', next.id) : '') +
    '</div></div>'
  );
}

function resultPanel(a, s) {
  let content = '';
  if (a.total > 0) {
    const weak = getWeak(a);
    if (weak.length)
      content = weak
        .slice(0, 3)
        .map((x) =>
          adviceRow(
            s.skill,
            x.topic,
            s.level,
            x.topic + ' · ' + x.miss + '/' + x.total + ' salah',
            s.id,
          ),
        )
        .join('');
    else if (a.details?.length)
      content =
        '<p>Semua detail jawaban tersimpan benar. Coba set baru dengan tingkat kesulitan sama atau lebih tinggi untuk menguji konsistensi.</p>';
    else
      content =
        '<p>Detail per topik belum tersedia pada percobaan lama ini. Skor asli tetap tersimpan; kerjakan set baru untuk diagnosis lebih spesifik.</p>';
  } else {
    if (s.skill === 'Writing') {
      const flags = writingFlags(a.text);
      if (s.minWords && wordCount(a.text) < s.minWords)
        content +=
          '<div class="note"><strong>Word count:</strong> ' +
          wordCount(a.text) +
          '/' +
          s.minWords +
          ' kata minimum. Tambahkan penjelasan atau perbandingan yang relevan, bukan filler.</div>';
      if (flags.length)
        content +=
          '<p><strong>Pola grammar yang perlu dicek manual</strong> (deteksi aturan sederhana; bukan koreksi AI atau penilaian band):</p>' +
          flags
            .map(
              (f) =>
                '<div class="gt-coach-item"><p><strong>' +
                esc(f.original) +
                '</strong> → ' +
                esc(f.correction) +
                ' · ' +
                esc(f.why) +
                '</p>' +
                adviceRow('Grammar', f.topic, s.level, f.topic, s.id) +
                '</div>',
            )
            .join('');
      else
        content +=
          '<p class="small muted">Tidak ada pola dari pemeriksaan terbatas yang terdeteksi. Ini tidak berarti esai bebas kesalahan.</p>';
    }
    const rated = Object.entries(a.rubric || {})
      .filter(([k, v]) => v !== '' && v != null && Number.isFinite(Number(v)))
      .sort((a, b) => Number(a[1]) - Number(b[1]));
    if (rated.length)
      content += adviceRow(
        s.skill,
        rated[0][0],
        s.level,
        'Rubrik terendah tercatat: ' + rated[0][0] + ' (' + rated[0][1] + ')',
        s.id,
      );
    else
      content +=
        '<p>Belum ada rubrik penilai; tidak bisa menyimpulkan band atau kelemahan keseluruhan' +
        (s.skill === 'Speaking' ? ' (khususnya pronunciation tanpa audio)' : '') +
        '.</p>' +
        adviceRow(
          s.skill,
          'Feedback rubrik',
          s.level,
          'Langkah berikutnya: review dengan rubrik',
          s.id,
        );
    content +=
      '<div class="row">' +
      action('Salin untuk feedback', 'pcopy', 'secondary', a.id) +
      link('Rubrik IELTS', rubric) +
      '</div>';
  }
  return (
    '<div class="card section gt-coach"><h2>Personal study plan · setelah latihan</h2><p class="subtitle">Berdasarkan jawaban atau feedback yang tersimpan. Skor dan pembahasan asli tidak diubah.</p>' +
    content +
    '<p class="small muted">Pilih satu prioritas saja. Latihan 15–25 menit, review dan uji ulang dalam 2–3 hari. Mini-test bukan estimasi band.</p></div>'
  );
}

function historyPanel() {
  const grouped = new Map();
  for (const a of recentAttempts()) {
    const s = getSet(a.set);
    if (!s || !a.total) continue;
    for (const x of getWeak(a)) {
      const k = s.skill + '|' + x.topic;
      const prior = grouped.get(k) || {
        skill: s.skill,
        topic: x.topic,
        miss: 0,
        sets: 0,
        level: s.level,
      };
      prior.miss += x.miss;
      prior.sets++;
      grouped.set(k, prior);
    }
  }
  const top = [...grouped.values()].sort((a, b) => b.sets - a.sets || b.miss - a.miss).slice(0, 3);
  return (
    '<div class="card section gt-coach"><h2>Prioritas belajar dari riwayat</h2><p class="subtitle">Diambil dari percobaan terbaru setiap paket. Lebih banyak paket salah = indikasi prioritas, bukan diagnosis band.</p>' +
    (top.length
      ? top
          .map((x) =>
            adviceRow(
              x.skill,
              x.topic,
              x.level,
              x.skill + ' · ' + x.topic + ' — ' + x.miss + ' salah pada ' + x.sets + ' paket',
            ),
          )
          .join('')
      : '<p>Belum cukup data kesalahan objektif. Mulai Grammar Easy dan Listening Easy sesuai baseline B1/A2.</p>') +
    ['Writing', 'Speaking']
      .map((skill) => {
        const a = latestRubric(skill);
        if (!a) return '';
        const r = Object.entries(a.rubric)
          .filter(([k, v]) => v !== '' && v != null && Number.isFinite(Number(v)))
          .sort((a, b) => +a[1] - +b[1]);
        return r.length
          ? adviceRow(
              skill,
              r[0][0],
              getSet(a.set)?.level,
              skill + ' · rubrik ' + r[0][0] + ' (' + r[0][1] + ')',
              a.set,
            )
          : '';
      })
      .join('') +
    '</div>'
  );
}

export { historyPanel, link, resultPanel };
