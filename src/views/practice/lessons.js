import { getGrammar, getTopic, official, writingFlags } from '../../models/practice/diagnostics.js';
import { grammarRule, rules } from '../../models/practice/explanations.js';
import { exercises, lessonKey, nonGrammar } from '../../models/practice/lessons.js';
import { esc } from '../shared/dom.js';
import { action } from '../shared/ui.js';
import { link } from './diagnostics.js';
import { explainAnswer } from './explanations.js';

function lessonBody(key, s, q) {
  const grammar = exercises[key],
    non = nonGrammar[key];
  let rule, example, why, exercise, answer, steps;
  if (grammar) {
    const special = {
      'Present perfect': [
        'Present perfect menghubungkan masa lampau dan sekarang. Untuk aktivitas yang masih berlangsung, gunakan have/has + V3.',
        'I have taught English since 2024.',
        'Since menunjukkan titik awal.',
      ],
      'Past simple': [
        'Past simple menyatakan aksi/keadaan yang sudah selesai pada waktu lampau.',
        'The number fell last year.',
        'Last year adalah periode lampau selesai.',
      ],
      'Present continuous': [
        'Gunakan am/is/are + V-ing untuk aktivitas yang sedang berlangsung.',
        'She is studying right now.',
        'Is sesuai dengan she; studying adalah verb-ing.',
      ],
      'Gradable & non-gradable adjectives': [
        'Gradable bisa memiliki tingkat intensitas: a little cold, quite cold, very cold. Non-gradable seperti impossible atau extreme adjective seperti freezing lazim memakai absolutely/completely. Penggunaan nyata tetap bergantung konteks.',
        "I'm very tired. / I'm absolutely exhausted.",
        'Exhausted sudah mengandung makna sangat lelah.',
      ],
    };
    [rule, example, why] = special[key] || rules[key];
    [exercise, answer, steps] = grammar;
  } else if (non) {
    [rule, exercise, answer, steps] = non;
    example = exercise;
    why = answer;
  } else return '';
  let [label, url, drill] = getTopic(
    s?.skill || (grammar ? 'Grammar' : 'Reading'),
    key,
    s?.level || 'Medium',
  );
  if (key === 'Present perfect') {
    label = 'British Council · Present perfect';
    url = getGrammar + '/present-perfect';
  }
  if (key === 'Gradable & non-gradable adjectives') {
    label = 'British Council · Adjectives';
    url = getGrammar + '/adjectives-gradable-non-gradable';
  }
  const atSkill =
    key === 'Prepositions' && /good\s+_{2,}/i.test(q?.prompt || '') && q.answer.includes('at');
  if (atSkill) {
    rule =
      'Untuk menyebut kemampuan seseorang, pakai be good at. Setelah at, tulis nama bidang atau aktivitas.';
    steps =
      'Pilih am, is, atau are sesuai subjek. Tambahkan good at, lalu kata benda atau kata kerja berakhiran -ing.';
    example = 'She is good at explaining difficult ideas.';
    why =
      'Explaining menyebut aktivitas yang dia kuasai. Kalau menyebut bidang, lo juga bisa bilang She is good at maths.';
    exercise = 'My students are good at ___ bugs. (find / finding)';
    answer = 'Finding. Setelah preposisi at, gunakan bentuk -ing untuk menyebut aktivitas.';
    drill =
      'Tulis dua kalimat tentang kelas lo. Sebutkan satu bidang yang lo kuasai dan satu aktivitas yang murid lo kuasai.';
  }
  const specific = q
    ? '<div class="note"><strong>Hubungan dengan soal lo</strong><p>' +
      esc(q.prompt) +
      '</p><p><strong>Jawaban benar:</strong> ' +
      esc(q.answer.join(' / ')) +
      '</p>' +
      (s.skill === 'Grammar'
        ? '<p>' +
          esc(
            atSkill
              ? 'She is good at explaining ideas. Kata at menghubungkan good dengan aktivitas explaining ideas.'
              : grammarRule(q)[0],
          ) +
          '</p>'
        : '') +
      (atSkill
        ? ''
        : '<p>' + esc(q.explain || 'Bandingkan jawaban dengan bukti dari materi.') + '</p>') +
      '</div>'
    : '';
  return (
    '<div class="gt6-lesson"><p class="subtitle">' +
    esc(s?.skill || (grammar ? 'Grammar' : 'IELTS')) +
    ' · Materi ringkas</p><h3>Konsep dasar</h3><p>' +
    esc(rule) +
    '</p><h3>Cara pakai</h3><p>' +
    esc(steps) +
    '</p><div class="gt6-example"><strong>Contoh & penjelasan</strong><p>' +
    esc(example) +
    '</p><p>' +
    esc(why) +
    '</p></div>' +
    specific +
    '<h3>Cek pemahaman</h3><p>' +
    esc(
      grammar ? exercise : 'Coba jawab ulang contoh dengan alasan sendiri sebelum membuka kunci.',
    ) +
    '</p><details class="gt5-detail"><summary>Lihat jawaban</summary><p>' +
    esc(answer) +
    '</p></details><h3>Kalau mau belajar lebih lanjut</h3><p>' +
    esc(drill) +
    '</p><div class="row">' +
    link(label, url) +
    link('IELTS · Sample test resmi', official) +
    '</div><p class="small muted">Rangkuman dan contoh latihan original; referensi eksternal bersifat opsional.</p></div>'
  );
}

function renderAnswerExplanation(a, s, q, i, d) {
  return (
    explainAnswer(a, s, q, i, d) +
    (d.correct === false
      ? '<div class="gt6-study-link"><span>Materi: <strong>' +
        esc(lessonKey(s, q)) +
        '</strong></span>' +
        action('Pelajari materi', 'gt6-lesson', 'secondary', s.id + '|' + i) +
        '</div>'
      : '')
  );
}

function lessonSuggestions(a, s) {
  const groups = new Map();
  (a.details || []).forEach((d, i) => {
    const q = s.questions?.[i];
    if (!q || d.correct !== false) return;
    const k = lessonKey(s, q),
      v = groups.get(k) || {
        key: k,
        i,
        count: 0,
      };
    v.count++;
    groups.set(k, v);
  });
  if (s.skill === 'Writing')
    for (const f of writingFlags(a.text)) {
      const v = groups.get(f.topic) || {
        key: f.topic,
        count: 0,
        writing: true,
      };
      v.count++;
      groups.set(f.topic, v);
    }
  const ranked = [...groups.values()].sort((a, b) => b.count - a.count);
  const card = (v) =>
    '<div class="gt6-study-link"><div><strong>' +
    esc(v.key) +
    '</strong><p class="small muted">' +
    v.count +
    (v.writing ? ' pola terdeteksi (cek manual)' : ' jawaban salah') +
    ' · review materi & cek pemahaman</p></div>' +
    action(
      'Pelajari',
      v.writing ? 'gt6-topic' : 'gt6-lesson',
      'secondary',
      v.writing ? v.key : s.id + '|' + v.i,
    ) +
    '</div>';
  return ranked.length
    ? '<div class="card section"><h2>Materi yang perlu lo pelajari</h2><p class="subtitle">Mulai dari topik dengan kesalahan terbanyak. Pilih satu atau dua dulu, lalu coba soal lain.</p>' +
        ranked.slice(0, 3).map(card).join('') +
        (ranked.length > 3
          ? '<details class="gt5-detail"><summary>Topik lainnya (' +
            (ranked.length - 3) +
            ')</summary>' +
            ranked.slice(3).map(card).join('') +
            '</details>'
          : '') +
        '</div>'
    : '';
}

export { lessonBody, lessonSuggestions, renderAnswerExplanation };
