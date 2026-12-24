import { category, grammarRule, rules } from './explanations.js';

const exercises = {
  'Subject–verb agreement': [
    'The list of tasks ___ (is/are) long.',
    'is — inti subjeknya list, bukan tasks.',
    'Coret frasa of + noun untuk menemukan subjek inti.',
  ],
  'Articles & nouns': [
    'She gave me ___ advice. (an/some)',
    'some — advice adalah uncountable noun.',
    'Tandai noun countable/uncountable sebelum memilih artikel.',
  ],
  Prepositions: [
    'Sales grew ___ 20% (by/to) from 100 to 120 units.',
    'by — besarnya kenaikan, bukan nilai akhir.',
    'Bedakan from (awal), to (akhir), by (selisih), at (nilai).',
  ],
  'Tenses & agreement': [
    'I ___ (live) here since 2020.',
    'have lived — mulai dulu dan masih relevan kini.',
    'Tandai penanda waktu: in 2020 → past; since 2020 → perfect.',
  ],
  'Present perfect': [
    'She ___ (work) here since June.',
    'has worked — sejak Juni hingga sekarang.',
    'has/have + V3. Since = titik awal; for = durasi.',
  ],
  'Past simple': [
    'Last year, enrolment ___ (fall).',
    'fell — last year menandai periode lampau selesai.',
    'Subjek + V2; pertanyaan/negatif memakai did + V1.',
  ],
  'Present continuous': [
    'They ___ (analyse) the figures right now.',
    'are analysing — aksi berlangsung sekarang.',
    'am/is/are + verb-ing; jangan hilangkan auxiliary.',
  ],
  'Relative clauses': [
    'The researcher, ___ works in London, published a report.',
    'who — orang, informasi tambahan di antara koma.',
    'Identifikasi noun yang dijelaskan; cek koma dan fungsi relative word.',
  ],
  Conditionals: [
    'If I had revised, I ___ (pass) the exam.',
    'would have passed — hipotesis masa lampau.',
    'Pilih real condition, unreal present, atau unreal past sebelum memilih tense.',
  ],
  'Sentence structure': [
    'Perbaiki: Although the course was hard, but I finished it.',
    'Although the course was hard, I finished it.',
    'Setiap main clause perlu subjek dan finite verb; jangan pakai dua conjunction bertabrakan.',
  ],
  'Verb patterns': [
    'I avoid ___ (repeat) the same mistake.',
    'repeating — avoid + gerund.',
    'Hafalkan verb + pola (enjoy doing, decide to do), bukan kata lepas.',
  ],
  Modifiers: [
    'Perbaiki: After reviewing the report, the errors were obvious.',
    'After reviewing the report, the editor noticed the errors.',
    'Pelaku pada frasa pembuka harus sama dengan subjek klausa utama.',
  ],
  'Passive voice': [
    'The documents must ___ (submit) tomorrow.',
    'be submitted — modal + be + V3.',
    'Temukan penerima aksi; pilih bentuk be sesuai tense, lalu V3.',
  ],
  Parallelism: [
    'The policy aims to reduce waste, improve safety and ___ (lower/lowering) costs.',
    'lower — sejajar dengan reduce dan improve.',
    'Lingkari daftar yang dihubungkan and/or; samakan pola.',
  ],
  Subordination: [
    '___ (Although/Despite) the delay, the class started.',
    'Despite — diikuti noun phrase, bukan klausa.',
    'Although/because + subject + verb; despite/because of + noun/gerund.',
  ],
  Collocations: [
    'The findings are consistent ___ earlier research.',
    'with — consistent with adalah pasangan alami.',
    'Pelajari frasa utuh; catat 5 pasangan dari bacaan.',
  ],
  Modality: [
    'The small study ___ (may/must) suggest a link, but evidence is limited.',
    'may — klaim kemungkinan, bukan kepastian.',
    'Sesuaikan kekuatan klaim dengan kekuatan bukti.',
  ],
  Inversion: [
    'Only then ___ (did we/we did) notice the problem.',
    'did we — auxiliary mendahului subjek.',
    'Negative/restrictive adverbial di awal → auxiliary + subject + verb.',
  ],
  Subjunctive: [
    'They recommended that she ___ (be/is) present.',
    'be — formal mandative subjunctive.',
    'recommend that + subject + base verb; bentuk alternatif should + base verb juga ada.',
  ],
  'Word forms': [
    'The data changed ___ (significant/significantly).',
    'significantly — adverb menerangkan verb changed.',
    'Tentukan apa yang diterangkan blank sebelum memilih suffix.',
  ],
  Pronouns: [
    'The instructor gave ___ (they/them) feedback.',
    'them — object pronoun setelah gave.',
    'I/me/my; they/them/their: pilih dari fungsi dalam kalimat.',
  ],
  'Noun clauses': [
    'What matters ___ (is/are) accuracy.',
    'is — klausa what matters sebagai satu ide.',
    'Klausa nominal dapat berfungsi sebagai subjek atau objek.',
  ],
  Comparisons: [
    'The revised method is ___ (more better/better) than the old one.',
    'better — sudah comparative, tidak memakai more.',
    'Gunakan -er atau more, bukan keduanya; cek irregular seperti better.',
  ],
  'Gradable & non-gradable adjectives': [
    'It was absolutely ___ (cold/freezing) outside.',
    'freezing — extreme adjective lazim dengan absolutely.',
    'Gradable punya skala (very cold); extreme adjective menyatakan intensitas tinggi (absolutely freezing).',
  ],
};

const nonGrammar = {
  'True/False/Not Given': [
    'Tentukan hubungan klaim dengan fakta bacaan, bukan pengetahuan umum.',
    'Teks: The class meets on Mondays. Klaim: It meets twice a week.',
    'Not Given — teks tidak menyatakan frekuensi lengkap.',
    'Cari bukti → periksa kata pembatas seperti all/only/most → pilih True bila didukung, False bila dibantah, Not Given bila tidak cukup.',
  ],
  'Matching headings': [
    'Judul merangkum seluruh ide utama paragraf, bukan satu detail menarik.',
    'Paragraf: Several tools were tested, but only one reduced costs. Pilih ide: (A) daftar tools (B) hasil uji biaya.',
    'B — hasil biaya adalah pesan utama.',
    'Baca awal dan akhir, tulis ringkasan 3–6 kata, cocokkan makna judul.',
  ],
  'Matching information': [
    'Cari lokasi informasi tertentu, bukan judul keseluruhan.',
    'A membahas biaya; B menjelaskan jadwal. Di mana informasi waktu?',
    'B — jadwal memberi informasi waktu.',
    'Underline kata kunci; scan sinonim; baca kalimat sebelum dan sesudahnya.',
  ],
  'Evidence & paraphrase': [
    'IELTS sering mengganti kata dengan sinonim atau struktur berbeda. Jawaban harus tetap mempertahankan makna dan batas klaim.',
    'Teks: Costs fell slightly. Opsi: (A) costs decreased modestly (B) costs collapsed.',
    'A — slightly ≈ modestly, bukan collapse.',
    'Pilih kata kunci, cari padanan makna, cek angka, scope, negasi, dan pembatas.',
  ],
  'Completion & spelling': [
    'Blank membutuhkan jenis kata yang tepat dan jawaban dari sumber sesuai instruksi jumlah kata.',
    'Instruksi ONE WORD ONLY. Teks: The course requires a laptop. The course requires a ___.',
    'laptop — noun tunggal, satu kata.',
    'Prediksi noun/verb/number, cari bukti, lalu cek grammar, ejaan dan word limit.',
  ],
  'Inference & main idea': [
    'Inferensi harus didukung konteks. Gagasan utama adalah inti argumen, bukan contoh atau kesimpulan yang berlebihan.',
    'Teks: The pilot helped, but more data is needed. Apakah metode sudah terbukti selalu berhasil?',
    'Tidak — penulis menyatakan hasil awal dengan batasan.',
    'Cari sikap penulis/pembicara, perhatikan however, may, only, suggests, dan batas bukti.',
  ],
  'Distractors & corrections': [
    'Pembicara dapat menyebut pilihan salah sebelum memperbaikinya. Ikuti informasi akhir yang berlaku.',
    "We planned to meet at nine, but let's make it ten instead. Jam berapa?",
    '10 — nine dibatalkan oleh koreksi.',
    'Catat pilihan awal → penanda koreksi → pilihan final.',
  ],
  'Numbers, time & spelling': [
    'Prediksi apakah soal meminta jam, jumlah, tanggal, nama, atau harga. Bedakan bunyi mirip.',
    'The fee is fifteen pounds, not fifty. Fee?',
    '15 pounds — stress fifteen berbeda dari fifty.',
    'Latih dikte singkat, cek unit dan ejaan, putar ulang bersama transkrip.',
  ],
  'Listening comprehension': [
    'Jangan menunggu kata identik: audio bisa menggunakan paraphrase. Baca pertanyaan dahulu, lalu dengar konteks penuh.',
    'Audio: Participants must register before Friday. Kapan batas registrasi?',
    'Before Friday — bukan on Friday.',
    'Prediksi bentuk jawaban, dengar sinonim dan negasi, periksa transkrip setelah submit.',
  ],
};

function lessonKey(s, q) {
  const t = category(q);
  if (s.skill === 'Grammar') {
    if (t === 'Tenses & agreement') {
      const r = grammarRule(q)[0];
      if (r.startsWith('Kata since')) return 'Present perfect';
      if (r.startsWith('Periode lampau')) return 'Past simple';
      if (r.startsWith('Aksi sedang')) return 'Present continuous';
    }
    return rules[t] ? t : 'Sentence structure';
  }
  if (s.skill === 'Reading') {
    if (/true|false|not given/i.test(t)) return 'True/False/Not Given';
    if (/heading/i.test(t)) return 'Matching headings';
    if (/matching/i.test(t)) return 'Matching information';
    if (/inference|main idea|position|attitude/i.test(t)) return 'Inference & main idea';
    if (!q.options || /completion|spelling/i.test(t)) return 'Completion & spelling';
    return 'Evidence & paraphrase';
  }
  if (/distractor|correction/i.test(t)) return 'Distractors & corrections';
  if (/number|time|spell|name/i.test(t)) return 'Numbers, time & spelling';
  if (/inference|main idea|attitude/i.test(t)) return 'Inference & main idea';
  if (!q.options || /completion/i.test(t)) return 'Completion & spelling';
  return 'Listening comprehension';
}

export { exercises, lessonKey, nonGrammar };
