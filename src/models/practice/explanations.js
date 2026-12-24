import answerExplanations from '../../data/explanations.json' with { type: 'json' };

const rules = {
  'Subject–verb agreement': [
    'Temukan subjek inti, bukan kata benda terdekat. Subjek tunggal membutuhkan verb tunggal (is/has/verb-s); subjek jamak memakai are/have/base verb.',
    'The number of students has increased. / A number of students have registered.',
    'The number = tunggal; a number of = beberapa orang.',
  ],
  'Articles & nouns': [
    'Tentukan apakah noun singular countable, plural atau uncountable. A/an untuk satu countable noun yang belum spesifik; the untuk rujukan tertentu. Uncountable noun tidak memakai a/an.',
    'a course · an hour · some information',
    'Information tidak memakai a/an atau akhiran -s dalam pemakaian biasa.',
  ],
  Prepositions: [
    'Pelajari pola kata dan preposition sebagai unit. Untuk tren, from–to menunjukkan titik awal–akhir, by menunjukkan besaran perubahan, at menunjukkan nilai.',
    'Sales rose from 20 to 35, by 15 units.',
    'Jangan menukar besaran perubahan dengan nilai akhir.',
  ],
  'Tenses & agreement': [
    'Identifikasi waktu dan subjek. Past simple untuk waktu lampau selesai; present perfect untuk hubungan pengalaman/perubahan dari masa lalu ke sekarang; present continuous untuk aksi berlangsung.',
    'Sales rose in 2020. / Sales have risen since 2020.',
    'In 2020 adalah waktu selesai; since 2020 berlanjut ke sekarang.',
  ],
  'Relative clauses': [
    'Lihat noun rujukan dan tanda koma. Who untuk orang, which untuk benda, whose untuk kepemilikan, where untuk tempat. Non-defining clause memakai koma dan bukan that.',
    'The course, which began last month, is popular.',
    'Which memberi informasi tambahan tentang course.',
  ],
  Conditionals: [
    'Bedakan kondisi umum/realistis (if + present) dari hipotesis kini (if + past, would + base verb) dan hipotesis lampau (if + had + V3, would have + V3).',
    'If they had studied, they would have passed.',
    'Kondisi dan akibat sama-sama mengacu pada kemungkinan yang sudah berlalu.',
  ],
  'Sentence structure': [
    'Pastikan tiap main clause memiliki subjek dan finite verb. Conjunction seperti although/because mengawali subordinate clause; jangan menumpuk although dengan but.',
    'Although it was difficult, I finished the task.',
    'Klausa setelah although perlu main clause, tanpa but.',
  ],
  'Verb patterns': [
    'Periksa kata sebelum blank. Modal diikuti base verb; preposition diikuti noun atau gerund; beberapa verb seperti enjoy/suggest diikuti -ing, want/decide diikuti to-infinitive.',
    'I enjoy learning. / I decided to learn. / I can learn.',
    'Pola bergantung pada verb pertama, bukan hanya arti verb kedua.',
  ],
  Modifiers: [
    'Modifier pada awal kalimat harus menerangkan subjek main clause. Letakkan kata yang diterangkan tepat di dekat modifier agar tidak dangling.',
    'After analysing the data, the team revised the report.',
    'Team yang menganalisis, bukan report.',
  ],
  'Passive voice': [
    'Passive menyatakan subjek menerima aksi. Rumus be sesuai tense + past participle (V3); modal passive = modal + be + V3.',
    'The survey was conducted in 2025. / It must be reviewed.',
    'Survey menerima aksi conducted; was menunjukkan lampau.',
  ],
  Parallelism: [
    'Jika beberapa aksi dikoordinasikan oleh and/or, samakan bentuk gramatikalnya: verb dengan verb, gerund dengan gerund, atau adjective dengan adjective.',
    'The project aims to reduce costs, improve access and raise quality.',
    'Reduce, improve dan raise berbentuk base verb sejajar.',
  ],
  Subordination: [
    'Although/even though diikuti klausa; despite/in spite of diikuti noun phrase atau gerund. Because diikuti klausa; because of diikuti noun phrase.',
    'Although it was costly, it worked. / Despite the cost, it worked.',
    'Perhatikan jenis unsur setelah penghubung.',
  ],
  Collocations: [
    'Gunakan pasangan lexical yang lazim, bukan sekadar sinonim per kata. Dalam academic English, preposition dan pilihan verb terikat pada ungkapan tertentu.',
    'The results are consistent with earlier work.',
    'Consistent with adalah pasangan yang digunakan dalam konteks ini.',
  ],
  Modality: [
    'Sesuaikan modal dengan kekuatan bukti. May/might/could menunjukkan kemungkinan; must menunjukkan keharusan atau inferensi kuat; modal biasanya diikuti base verb.',
    'The results may indicate a link, but do not prove causality.',
    'May membatasi klaim agar tidak melebihi bukti.',
  ],
  Inversion: [
    'Setelah beberapa negative/restrictive adverbial di awal (only when, not until, rarely), balik auxiliary dan subjek; gunakan did untuk past simple bila perlu.',
    'Only after the audit did we notice the error.',
    'Did muncul sebelum subjek, notice kembali ke base verb.',
  ],
  Subjunctive: [
    'Dalam formal English, demand/recommend/suggest that + subject + base form dapat dipakai untuk rekomendasi. Base form tidak menerima -s.',
    'The panel recommended that the document be revised.',
    'Be dipakai setelah that dalam mandative subjunctive.',
  ],
  'Word forms': [
    'Tentukan fungsi blank: noun untuk benda/konsep, adjective untuk menerangkan noun, adverb untuk menerangkan verb/adjective.',
    'The results changed significantly.',
    'Significantly adalah adverb yang menerangkan changed.',
  ],
  Pronouns: [
    'Bedakan subject pronoun (I/she/they), object pronoun (me/her/them) dan possessive determiner (my/her/their).',
    'The teacher gave them their work.',
    'Them adalah objek; their menerangkan work.',
  ],
  'Noun clauses': [
    'Klausa what/that/whether dapat berfungsi seperti satu noun phrase. Agreement bergantung pada makna klausa sebagai subjek; satu proposisi biasanya singular.',
    'What matters is the quality of the evidence.',
    'What matters mewakili satu hal/konsep.',
  ],
  Comparisons: [
    'Gunakan comparative dengan than dan superlative dengan the. Jangan menggandakan comparative seperti more better.',
    'This course is better than the earlier one.',
    'Better sudah comparative dari good.',
  ],
};

function getPrompt(q) {
  return q.prompt.replace(/^(?:Bacaan|Recording) \d+\s*[—–·-]\s*/i, '');
}

function category(q) {
  if (q.answer.some((a) => ['True', 'False', 'Not Given'].includes(a)))
    return 'True/False/Not Given';
  if (q.topic === 'Between pairs with and.') return 'Prepositions';
  return q.topic || 'Evidence & paraphrase';
}

function source(s, q) {
  const m = q.prompt.match(/^(Bacaan|Recording) (\d+)\s*[—–·-]/i),
    n = m ? Number(m[2]) : 0;
  if (s.skill === 'Reading') {
    const ps = (s.passage || []).filter(([label]) => !n || label.startsWith('Bacaan ' + n + ' · '));
    return {
      ps,
      scope: n ? 'Bacaan ' + n : 'Bacaan',
    };
  }
  if (s.skill === 'Listening') {
    const audio = n ? s.recordings?.[n - 1]?.audio : s.audio;
    return {
      audio: audio || '',
      scope: n ? 'Recording ' + n : 'Transkrip',
    };
  }
  return {};
}

const stopWords = new Set(
  'the a an of to in and or is are was were be by as on at for it this that these those with from what which who when why how can could should would did does do no not given true false one word two words number choose correct answer paragraph statement information stated write more than only recording bacaan'.split(
    ' ',
  ),
);

function getWords(s) {
  return (
    String(s || '')
      .toLowerCase()
      .replace(/[’']/g, '')
      .match(/[a-z0-9]+/g)
      ?.filter((x) => !stopWords.has(x) && x.length > 1)
      .map((x) => x.replace(/(ing|ed|s)$/, '')) || []
  );
}

function score(text, words) {
  const has = new Set(getWords(text));
  return [...new Set(words)].filter((w) => has.has(w)).length;
}

function getEvidence(s, q) {
  const ctx = source(s, q),
    prompt = getPrompt(q),
    key =
      s.skill + '|' + (s.skill === 'Listening' ? ctx.audio + '|' : '') + prompt + '|' + q.answer[0],
    cur = answerExplanations[key];
  if (cur)
    return {
      ...cur,
      scope: ctx.scope,
      verified: true,
    };
  if (s.skill === 'Reading' && q.answer[0] === 'Not Given')
    return {
      scope: ctx.scope,
      why:
        'Pernyataan menambahkan detail yang teks tidak pastikan. ' +
        (q.explain || 'Tidak ada bukti eksplisit untuk mendukung atau membantah detail itu.'),
      verified: true,
    };
  const proof = String(q.explain || '');
  if (s.skill === 'Reading' && ctx.ps?.length) {
    const letter =
      (q.options?.every((x) => /^[A-Z]$/.test(x)) && /^[A-Z]$/.test(q.answer[0])
        ? q.answer[0]
        : null) ||
      proof.match(
        /\b(?:paragraph\s+)?([A-Z])\s+(?:says|states|explicitly|distinguishes|explains|describes|mentions|identifies|notes|gives|contains|addresses|shows)/i,
      )?.[1] ||
      prompt.match(/\bparagraph ([A-Z])\b/i)?.[1];
    if (letter) {
      const hit = ctx.ps.find(
        ([l]) => l === letter.toUpperCase() || l.endsWith(' · ' + letter.toUpperCase()),
      );
      if (hit)
        return {
          scope: ctx.scope,
          label: hit[0],
          evidence: hit[1],
          verified: true,
        };
    }
    const ranked = ctx.ps
      .map(([label, text]) => ({
        label,
        evidence: text,
        score:
          score(text, getWords(prompt)) * 2 +
          score(text, getWords(q.answer.join(' '))) * 3 +
          score(text, getWords(proof)),
      }))
      .sort((a, b) => b.score - a.score);
    return ranked[0]?.score > 0
      ? {
          ...ranked[0],
          scope: ctx.scope,
          verified: false,
        }
      : {
          scope: ctx.scope,
        };
  }
  if (s.skill === 'Listening' && ctx.audio) {
    const lines = ctx.audio.split(/(?<=[.!?])\s+/).filter(Boolean);
    const ranks = lines
      .map((text, i) => ({
        evidence: text,
        i,
        score:
          score(text, getWords(prompt)) +
          score(text, getWords(q.answer.join(' '))) * 4 +
          score(text, getWords(proof)) * 2,
      }))
      .sort((a, b) => b.score - a.score);
    if (ranks[0]?.score > 0)
      return {
        ...ranks[0],
        scope: ctx.scope,
        label: 'Potongan transkrip terkait',
        verified: false,
      };
    return {
      scope: ctx.scope,
      evidence: ctx.audio,
      label: 'Transkrip recording terkait',
      verified: false,
    };
  }
  return {
    scope: ctx.scope,
  };
}

function filled(prompt, a) {
  return /_{2,}/.test(prompt)
    ? prompt.replace(/_{2,}/, () => (/no article/i.test(a) ? '' : a)).replace(/\s{2,}/g, ' ')
    : a;
}

function grammarRule(q) {
  const cat = category(q),
    ex = String(q.explain || ''),
    p = q.prompt,
    ans = q.answer[0];
  if (cat === 'Tenses & agreement') {
    if (/since|present perfect/i.test(p + ' ' + ex) && /\b(has|have)\b/i.test(ans))
      return [
        'Kata since menunjukkan titik awal masa lampau yang terkait dengan sekarang. Gunakan has/have + V3; pilih has untuk subjek tunggal dan have untuk subjek jamak.',
        'The number of learners has risen since 2020.',
        'Since 2020 menetapkan titik awal, bukan satu kejadian yang selesai.',
      ];
    if (
      /yesterday|last (?:week|night|year|month)|between .+ and|finished past|completed past/i.test(
        p + ' ' + ex,
      )
    )
      return [
        'Periode lampau sudah selesai; gunakan past simple atau bentuk past yang diminta konteks. Present perfect biasanya tidak dipakai bersama penanda waktu lampau selesai.',
        'The figure rose between 2015 and 2020.',
        'Rose adalah bentuk past dari rise.',
      ];
    if (
      /\bnow\b|ongoing|continuous|happening/i.test(p + ' ' + ex) &&
      /\b(am|is|are)\b.+ing/i.test(ans)
    )
      return [
        'Aksi sedang berlangsung: am/is/are + verb-ing. Sesuaikan auxiliary dengan subjek.',
        'She is working now.',
        'Is working menyatakan aktivitas yang sedang berlangsung.',
      ];
  }
  return (
    rules[cat] || [
      'Periksa pola sebelum dan sesudah blank, kata inti dan fungsi kata. Gunakan aturan spesifik pada kunci soal, bukan sekadar menerjemahkan kata.',
      'The team reviews the evidence before deciding.',
      'Cocokkan subjek, verb dan pola kalimat.',
    ]
  );
}

function grammarContrast(q, user) {
  const a = q.answer[0],
    u = String(user || '').trim(),
    t = category(q),
    head = (x) => x.toLowerCase().split(/\s+/)[0],
    ca = head(a),
    ua = head(u);
  if (!u)
    return 'Jawaban belum terisi. Jangan menebak bentuk verb sebelum menentukan aturan yang diuji.';
  if (
    ca !== ua &&
    ['has', 'have', 'is', 'are', 'was', 'were', 'does', 'do'].includes(ca) &&
    ['has', 'have', 'is', 'are', 'was', 'were', 'does', 'do'].includes(ua) &&
    /agreement|tense|passive/i.test(t)
  )
    return (
      'Lo memilih “' +
      u +
      '”, tetapi auxiliary yang dibutuhkan pada kalimat ini adalah “' +
      ca +
      '”. Periksa subjek inti dan penanda waktu; kata benda terdekat belum tentu subjek yang menentukan bentuk verb.'
    );
  if (/article/i.test(t) && (/^(a|an|the)$/i.test(a) || /no article/i.test(a)))
    return (
      'Pilihan “' +
      u +
      '” tidak sesuai cara noun phrase pada kalimat ini digunakan. ' +
      (/no article/i.test(a)
        ? 'Di sini tidak diperlukan artikel.'
        : 'Artikel yang tepat untuk konteks ini adalah “' + a + '”.') +
      ' Cek countability, spesifisitas dan bunyi awal (bukan sekadar huruf).'
    );
  if (t === 'Relative clauses' && /^(who|which|whose|where|that|whom)$/i.test(a))
    return (
      'Relative word “' +
      u +
      '” tidak sesuai fungsi klausa pada contoh ini. Yang dibutuhkan adalah “' +
      a +
      '”; identifikasi noun yang diterangkan dan apakah klausa dibatasi koma.'
    );
  if (t === 'Prepositions' || t === 'Collocations')
    return (
      'Dalam konteks kalimat ini, pasangan kata yang diterima adalah “' +
      a +
      '”, bukan “' +
      u +
      '”. Pilihan preposition/collocation tergantung pola kata dan makna hubungan, bukan terjemahan satu per satu.'
    );
  if (t === 'Passive voice')
    return (
      'Bentuk “' +
      u +
      '” tidak memenuhi pola pasif yang dituntut kalimat. Subjek menerima tindakan; bentuk yang tepat adalah “' +
      a +
      '” (be + V3 disesuaikan dengan tense/modal).'
    );
  if (t === 'Parallelism')
    return (
      '“' +
      u +
      '” tidak sesuai bentuk paralel yang digunakan dengan unsur lain pada kalimat. Samakan pola gramatikalnya dengan “' +
      a +
      '”.'
    );
  return (
    'Lo memilih “' +
    u +
    '”, bukan “' +
    a +
    '”. Bandingkan fungsi dan bentuk keduanya di kalimat lengkap, lalu gunakan alasan spesifik pada kunci dan aturan berikut. Jangan menghafal pilihan tanpa konteks.'
  );
}

function readingReason(q, d, info) {
  const a = q.answer[0],
    u = String(d.answer || '').trim(),
    tf = ['True', 'False', 'Not Given'].includes(a);
  if (tf) {
    const target =
      a === 'True'
        ? 'Teks mendukung pernyataan, termasuk jika kata-katanya diparafrasekan.'
        : a === 'False'
          ? 'Teks menyatakan hal yang tidak sesuai dengan pernyataan; harus ada informasi yang bertentangan.'
          : 'Teks tidak memastikan pernyataan tersebut dan tidak secara eksplisit membantahnya. Tidak disebutkan bukan berarti salah.';
    const wrong = !u
      ? 'Pernyataan belum lo klasifikasikan.'
      : u === 'Not Given' && a !== 'Not Given'
        ? 'Lo memilih Not Given, padahal ada informasi dalam bacaan yang mendukung atau membantahnya.'
        : u === 'False' && a === 'Not Given'
          ? 'Lo memilih False, tetapi tidak ada kontradiksi eksplisit; informasi tidak cukup berarti Not Given.'
          : u === 'True' && a === 'Not Given'
            ? 'Lo memilih True, tetapi klaim itu membutuhkan bukti eksplisit. Jangan menambahkan asumsi dari pengetahuan umum.'
            : a === 'False' && u === 'True'
              ? 'Lo menerima pernyataan, padahal detailnya bertentangan dengan teks.'
              : 'Klasifikasi lo tidak cocok dengan hubungan antara kalimat soal dan informasi di teks.';
    return [wrong, target];
  }
  if (/matching|heading/i.test(category(q)))
    return [
      u
        ? 'Pilihan “' + u + '” bukan paragraf/judul yang dipasangkan dengan fungsi dalam soal.'
        : 'Belum memilih paragraf/judul.',
      'Ringkas ide utama tiap paragraf; cocokkan fungsi atau informasi yang diminta, bukan sekadar kata yang sama.',
    ];
  if (!q.options)
    return [
      u
        ? 'Jawaban “' +
          u +
          '” berbeda dari bentuk jawaban yang diterima (“' +
          q.answer.join(' / ') +
          '”).'
        : 'Jawaban tidak terisi.',
      'Ambil kata yang tepat dari teks; cek batas jumlah kata, ejaan dan fungsi kata setelah blank.',
    ];
  return [
    u
      ? 'Pilihan “' +
        u +
        '” tidak sesuai kunci untuk pertanyaan ini. Bandingkan makna, ruang lingkup dan detail dengan jawaban “' +
        a +
        '”.'
      : 'Belum ada pilihan.',
    'Cari dukungan pada teks. Jangan memilih opsi yang hanya memakai kata yang sama atau memperluas klaim penulis.',
  ];
}

function listenReason(q, d, info) {
  const a = q.answer[0],
    u = String(d.answer || '').trim(),
    t = category(q);
  let why = !u
    ? 'Jawaban belum terisi. Dengarkan ulang recording terkait.'
    : 'Jawaban “' + u + '” berbeda dari informasi yang ditargetkan: “' + a + '”.';
  if (
    u &&
    info.evidence &&
    u.length > 2 &&
    info.evidence.toLowerCase().includes(u.toLowerCase()) &&
    /distractor|correction/i.test(t)
  )
    why +=
      ' Kata yang lo pilih juga muncul di kutipan; periksa apakah itu informasi awal, informasi yang dibatalkan, atau detail lain yang bukan jawaban.';
  if (/number|time|spell/i.test(t))
    return [
      why,
      'Dikte jam, tanggal, jumlah atau ejaan. Pastikan yang ditanya (waktu mulai vs selesai, biaya vs diskon), dan bedakan bentuk ucapan angka dari angka tertulis.',
    ];
  if (/distractor|correction/i.test(t))
    return [
      why,
      'Dengarkan hingga pembicara selesai. Penanda seperti originally, but, now, instead atau rather than dapat mengubah informasi; pilih detail yang masih berlaku.',
    ];
  if (/inference|attitude|main idea/i.test(t))
    return [
      why,
      'Identifikasi sikap dan tujuan pembicara dari kalimat lengkap, bukan kata yang berdiri sendiri.',
    ];
  return [
    why,
    'Baca pertanyaan sebelum audio, prediksi jenis jawaban, lalu cocokan paraphrase atau kata asli dengan detail yang diminta.',
  ];
}

export {
  category,
  filled,
  getEvidence,
  getPrompt,
  grammarContrast,
  grammarRule,
  listenReason,
  readingReason,
  rules,
  source,
};
