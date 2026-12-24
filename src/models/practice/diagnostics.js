const gtBC = 'https://learnenglish.britishcouncil.org/free-resources/';

const getGrammar = gtBC + 'grammar/b1-b2';

const rubric = 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail';

const mockUrl =
  'https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic';

const official =
  'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test';

const gtResources = {
  Grammar: [
    'British Council · B1–B2 Grammar',
    getGrammar,
    'Baca penjelasan topik, kerjakan kuis, lalu buat 5 kalimat dan cek ulang dengan aturan yang sama.',
  ],
  Listening: [
    'British Council · A2 Listening',
    gtBC + 'listening/a2',
    'Putar sekali, jawab, lalu dengarkan lagi sambil membaca transkrip. Catat bagian yang tidak terdengar.',
  ],
  Reading: [
    'British Council · B2 Reading',
    gtBC + 'reading/b2',
    'Tandai kata kunci, cari kalimat bukti, dan tulis paraphrase dari setiap jawaban salah.',
  ],
  Writing: [
    'British Council · B1 Writing',
    gtBC + 'writing/b1',
    'Baca model paragraf, perbaiki satu paragraf, kemudian minta feedback menggunakan rubrik.',
  ],
  Speaking: [
    'IELTS · rubrik Speaking',
    rubric,
    'Rekam 2 menit; dengarkan ulang bersama tutor dan catat 3 perbaikan yang terukur.',
  ],
};

function getTopic(skill, t, level) {
  const base = gtResources[skill] || gtResources.Grammar;
  if (skill === 'Grammar' || t === 'Grammatical Range & Accuracy') {
    const map = [
      [
        /tense|perfect/i,
        'Present perfect · British Council',
        getGrammar + '/present-perfect',
        'Tentukan waktu kejadian; tulis 5 pasangan past simple vs present perfect.',
      ],
      [
        /agreement/i,
        'British Council · Grammar B1–B2',
        getGrammar,
        'Garisbawahi subjek inti, coret modifier, lalu pilih verba tunggal/jamak. Buat 5 kalimat.',
      ],
      [
        /article|noun|countable/i,
        'British Council · Grammar B1–B2',
        getGrammar,
        'Kelompokkan 10 noun: countable atau uncountable; pilih a/an/the/no article, lalu tulis 5 kalimat.',
      ],
      [
        /passive/i,
        'British Council · Passives',
        getGrammar + '/passives',
        'Ubah 5 kalimat aktif menjadi pasif; jaga tense dan gunakan past participle.',
      ],
      [
        /conditional|inversion|subjunctive/i,
        'British Council · Grammar B1–B2',
        getGrammar,
        'Tentukan situasi nyata/hipotetis, lalu buat 5 pasangan if-clause dan result clause.',
      ],
      [
        /relative|modifier|subordin|sentence|parallel/i,
        'British Council · Grammar B1–B2',
        getGrammar,
        'Pisahkan main clause dan dependent clause; gabungkan 5 pasang kalimat tanpa fragment atau double conjunction.',
      ],
      [
        /preposition|collocation|verb pattern|word form/i,
        'British Council · Grammar B1–B2',
        getGrammar,
        'Catat 5 pola utuh dari koreksi, buat kalimat baru, ulangi besok tanpa melihat catatan.',
      ],
    ];
    const found = map.find((x) => x[0].test(t));
    return found ? found.slice(1) : gtResources.Grammar;
  }
  if (skill === 'Listening') {
    const l = level === 'Hard' ? 'b2' : level === 'Medium' ? 'b1' : 'a2';
    const drill = /distractor|correction/i.test(t)
      ? 'Tulis informasi awal → koreksi → jawaban final; dengarkan ulang dan tandai penanda seperti actually, instead, rather than.'
      : /number|spell|name|time/i.test(t)
        ? 'Lakukan dikte 10 angka, jam, nama, atau tanggal. Cek transkrip dan ejaan.'
        : base[2];
    return ['British Council · ' + l.toUpperCase() + ' Listening', gtBC + 'listening/' + l, drill];
  }
  if (skill === 'Reading' && /true|false|not given/i.test(t))
    return [
      'IELTS · Academic Reading sample',
      official,
      'Untuk tiap pernyataan, kutip bukti: True = didukung, False = bertentangan, Not Given = informasi tidak cukup. Jangan menebak dari pengetahuan luar.',
    ];
  if (skill === 'Reading' && /inference|main|position|matching|heading/i.test(t))
    return [
      'British Council · B2 Reading',
      gtBC + 'reading/b2',
      'Ringkas fungsi tiap paragraf satu kalimat; bedakan klaim penulis, contoh, dan batasan. Cocokkan jawaban dengan bukti.',
    ];
  if (/task achievement|task response|coherence|lexical|pronunciation|fluency/i.test(t))
    return [
      'IELTS · rubrik resmi',
      rubric,
      /coherence/i.test(t)
        ? 'Susun outline 4 paragraf dan cek apakah tiap ide berkembang secara logis.'
        : /lexical/i.test(t)
          ? 'Ganti 5 kata berulang dengan collocation yang tepat; jangan memaksakan kosakata sulit.'
          : /pronunciation|fluency/i.test(t)
            ? 'Rekam jawaban dan minta feedback audio; tandai pengulangan atau bagian yang tidak jelas.'
            : 'Bandingkan respons dengan instruksi dan descriptor; revisi bagian yang belum menjawab pertanyaan.',
    ];
  return base;
}

function getWeak(a) {
  const m = new Map();
  for (const d of Array.isArray(a?.details) ? a.details : []) {
    if (!d || typeof d.correct !== 'boolean') continue;
    const t = String(d.topic || 'Topik belum tercatat'),
      x = m.get(t) || {
        topic: t,
        total: 0,
        miss: 0,
      };
    x.total++;
    if (!d.correct) x.miss++;
    m.set(t, x);
  }
  return [...m.values()]
    .filter((x) => x.miss)
    .sort((a, b) => b.miss - a.miss || b.miss / b.total - a.miss / a.total);
}

function writingFlags(txt) {
  const rules = [
    [/\bI am agree\b/gi, 'I agree', 'Sentence structure', 'Agree adalah main verb.'],
    [
      /\b(informations|advices|evidences)\b/gi,
      (m) =>
        ({
          informations: 'information',
          advices: 'advice',
          evidences: 'evidence',
        })[m.toLowerCase()],
      'Articles & nouns',
      'Dalam pemakaian akademik umum, noun ini biasanya uncountable.',
    ],
    [/\bdiscuss about\b/gi, 'discuss', 'Verb patterns', 'Discuss umumnya langsung diikuti objek.'],
    [/\bdepends of\b/gi, 'depends on', 'Prepositions', 'Pola yang lazim adalah depend on.'],
    [
      /\bpeople is\b/gi,
      'people are',
      'Subject–verb agreement',
      'People umumnya plural ketika merujuk pada orang-orang.',
    ],
    [/\bcan to\b/gi, 'can + base verb', 'Verb patterns', 'Modal can langsung diikuti base verb.'],
    [/\bmore better\b/gi, 'better', 'Comparisons', 'Better sudah comparative.'],
    [
      /\b(is|are|was|were) consist of\b/gi,
      (m) =>
        m.toLowerCase().startsWith('is') ? 'consists of' : 'consist(s) of (sesuaikan tense/subjek)',
      'Verb patterns',
      'Consist biasanya digunakan tanpa be.',
    ],
  ];
  return rules
    .flatMap(([re, correction, topic, why]) =>
      [...String(txt || '').matchAll(re)].slice(0, 2).map((m) => ({
        original: m[0],
        correction: typeof correction === 'function' ? correction(m[0]) : correction,
        topic,
        why,
      })),
    )
    .slice(0, 5);
}

export { getGrammar, getTopic, getWeak, mockUrl, official, rubric, writingFlags };
