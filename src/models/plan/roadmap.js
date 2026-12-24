import { targets, overall, latestMock, mockScores } from './band-targets.js';
import { workspace } from '../core/runtime.js';
import { range, shift, today } from '../shared/date.js';
import { n } from '../shared/values.js';
import { bandOverall } from './scores.js';
import { makeTask } from './tasks.js';

const ROAD_START = '2027-01-04';

const grammarUnits = [
  [
    'Struktur kalimat',
    'Subject, verb, object, fragments, run-on sentences',
    'Tulis 10 kalimat; gabungkan 5 pasang kalimat tanpa comma splice.',
  ],
  [
    'Tenses & aspects',
    'Present, past, future, perfect; konsistensi waktu',
    'Tulis paragraf tentang pengalaman mengajar; koreksi tense.',
  ],
  [
    'Subject–verb agreement',
    'Singular/plural, third-person -s, subjek kompleks',
    'Perbaiki 15 contoh dan tulis ulang paragraf dengan subjek bervariasi.',
  ],
  [
    'Articles & nouns',
    'A/an/the, zero article, countable/uncountable',
    'Tulis 120 kata dan tandai semua noun phrase.',
  ],
  ['Clauses', 'Relative, noun, adverbial clauses', 'Buat 10 contoh clause dan periksa tanda baca.'],
  [
    'Complex sentences',
    'Subordination, conjunctions, punctuation',
    'Tulis dua paragraf argumentatif dengan kalimat simple dan complex.',
  ],
  [
    'Advanced structures',
    'Passive, conditionals, modals',
    'Deskripsikan sebuah proses dan buat argumen menggunakan modal.',
  ],
  [
    'Grammar accuracy',
    'Error correction, prepositions, sentence variety',
    'Ulangi error log; tulis ulang esai baseline dan bandingkan.',
  ],
];

const roadWeeks = [
  [
    'Diagnostic & sentence structure',
    'Kerjakan baseline 4 skill; 10 kalimat SVO dan koreksi fragment.',
  ],
  ['Tenses dan waktu', 'Cerita 150 kata tentang pengalaman; listening dengan transkrip.'],
  ['Subject–verb agreement', 'Drill agreement; rekam penjelasan topik umum 2 menit.'],
  ['Articles & countable nouns', 'Paragraf 150 kata; catat a/an/the dan noun yang keliru.'],
  ['Clauses dan coherence', 'Latih relative clauses; dengarkan dan rangkum satu audio.'],
  ['Complex sentences', 'Buat argument paragraph; periksa conjunction dan punctuation.'],
  ['Passive, conditionals, modals', 'Latih proses dan opini; speaking di luar topik coding.'],
  ['Review grammar bootcamp', 'Uji ulang error log, rewrite esai baseline, diagnostic akhir fase.'],
  ['Academic vocabulary', 'Pelajari collocations dalam konteks; rangkum dua artikel.'],
  ['Paraphrase & summary', 'Parafrase prompt tanpa mengubah makna; tulis ringkasan.'],
  ['Task 1: line chart', 'Identifikasi tren dan tulis overview, bandingkan data.'],
  ['Task 1: bar & table', 'Kelompokkan data; hindari daftar angka tanpa perbandingan.'],
  ['Task 2: opinion essay', 'Buat thesis jelas, dua alasan, contoh relevan.'],
  ['Task 2: discussion essay', 'Bahas dua pandangan dan opini sendiri.'],
  ['Listening: berbagai aksen', 'Latihan section dan analisis distraktor dengan transkrip.'],
  ['Reading: tipe soal', 'Latih True/False/Not Given dan matching; jelaskan jawaban.'],
  ['Assessment fase 2', 'Simulasi empat skill; tentukan dua kelemahan utama.'],
  ['Writing: task response', 'Tulis 2 esai, dapatkan feedback dan revisi satu.'],
  ['Writing: coherence', 'Susun paragraf berdasarkan satu ide utama; audit cohesion.'],
  ['Listening terukur', 'Kerjakan section dengan timer; log spelling dan distractor.'],
  ['Reading terukur', 'Latih passage dengan timer; cari bukti untuk tiap jawaban.'],
  ['Speaking Part 1 & 2', 'Rekam jawaban personal dan cue card; nilai fluency.'],
  ['Speaking Part 3', 'Latih argumen abstrak, alasan dan contoh.'],
  ['Writing: vocabulary', 'Prioritaskan collocations yang akurat dan paraphrase natural.'],
  ['Writing: grammar accuracy', 'Koreksi error yang berulang dari dua esai terakhir.'],
  ['Assessment pertengahan tahun', 'Full mock empat skill dan revisi prioritas.'],
  ['Task 1: maps & process', 'Tulis deskripsi proses atau peta dengan overview.'],
  ['Task 2: problem/solution', 'Analisis sebab, solusi dan keterkaitan argumen.'],
  ['Reading & Listening speed', 'Kerjakan dua set autentik; analisis setiap kesalahan.'],
  ['Writing 60 menit', 'Task 1 20 menit + Task 2 40 menit; nilai empat kriteria.'],
  ['Speaking mock', 'Simulasi tiga bagian, rekam, minta feedback.'],
  ['Full mock 1', 'Simulasi semua skill; evaluasi score gap dan stamina.'],
  ['Targeted correction', 'Latih dua error terbesar dari mock, lalu tes ulang.'],
  ['Full mock 2', 'Bandingkan dengan mock sebelumnya; revisi jadwal.'],
  ['Assessment Agustus', 'Evaluasi rata-rata hasil terbaru; pilih prioritas September.'],
  ['Full mock 3', 'Simulasi lengkap; utamakan konsistensi Reading/Listening.'],
  ['Writing refinement', 'Feedback eksternal terhadap 2 esai; revisi dan bandingkan.'],
  ['Full mock 4', 'Pantau timing dan jawaban benar; latih kelemahan terbesar.'],
  ['Assessment September', 'Cek apakah skor mendekati target secara stabil; adaptasi rencana.'],
  ['Simulasi kondisi ujian', 'Full mock dengan waktu asli dan review terfokus.'],
  ['Final weakness review', 'Review personal error log dan strategi soal yang sulit.'],
  ['Exam readiness', 'Latihan ringan, cek logistik, istirahat, evaluasi akhir.'],
];

const phases = [
  {
    start: 0,
    end: 7,
    name: 'Fondasi B1 → B2',
    date: 'Jan–Feb',
    goal: 'Grammar, listening dan diagnostic',
    ratio: '70% General English · 30% IELTS',
  },
  {
    start: 8,
    end: 16,
    name: 'Academic English',
    date: 'Mar–Apr',
    goal: 'Target latihan 6.0–6.5',
    ratio: '50% General English · 50% IELTS',
  },
  {
    start: 17,
    end: 25,
    name: 'Penguatan skill IELTS',
    date: 'Mei–Jun',
    goal: 'Target latihan 6.5–7.0',
    ratio: '30% General English · 70% IELTS',
  },
  {
    start: 26,
    end: 34,
    name: 'IELTS lanjutan',
    date: 'Jul–Agu',
    goal: 'Target latihan 7.0–7.5',
    ratio: '20% General English · 80% IELTS',
  },
  {
    start: 35,
    end: 38,
    name: 'Optimasi band 8',
    date: 'Sep',
    goal: 'Target latihan 7.5–8.0',
    ratio: 'Mock + koreksi terarah',
  },
  {
    start: 39,
    end: 41,
    name: 'Persiapan ujian',
    date: 'Okt',
    goal: 'Target overall 8.0',
    ratio: 'Simulasi, review, istirahat',
  },
];

const monthTargets = targets.map(([scores]) => overall(scores));

const monthNames = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
];

const skillTargets = {
  Listening: 8.5,
  Reading: 8.5,
  Writing: 7.5,
  Speaking: 7.5,
};

const roadDate = (i) => shift(ROAD_START, i * 7);

const roadIndex = (k) => {
  const i = Math.round(
    (Date.parse(k + 'T00:00:00Z') - Date.parse(ROAD_START + 'T00:00:00Z')) / 604800000,
  );
  return i >= 0 && i < 42 ? i : -1;
};

function migrateRoad(v) {
  if (!v.roadmap || typeof v.roadmap !== 'object' || Array.isArray(v.roadmap)) v.roadmap = {};
  const r = v.roadmap;
  if (!/^2027-10-(0[1-9]|[12][0-9]|3[01])$/.test(r.examDate || '')) r.examDate = '2027-10-24';
  for (const k of ['grammar', 'errors', 'writing', 'cambridge'])
    if (!Array.isArray(r[k])) r[k] = [];
  if (!r.monthly || typeof r.monthly !== 'object' || Array.isArray(r.monthly)) r.monthly = {};
  if (!r.baselineMigrated) {
    Object.values(v.weeks).forEach((w) => {
      if (w.level === 'B2 (estimasi pribadi)') w.level = 'B1 (EF SET, 9 Okt 2026)';
    });
    r.baselineMigrated = true;
  }
  return r;
}

function roadmapState() {
  return migrateRoad(workspace.state);
}

function roadmapTasks(i, totalHours = 11, ieltsHours = 8, previousCareer = []) {
  const plan = [
    ['Grammar & error log', i < 8 ? 2 : 1],
    ['Writing — ' + (i < 8 ? 'paragraf & rewrite' : 'Task 1/2 + feedback'), i < 8 ? 2.5 : 3],
    ['Listening — latihan & transkrip', 2],
    ['Reading — soal & analisis', 1],
    ['Speaking — rekam & review', 0.5],
  ];
  const allocate = (parts, amount) => {
    let left = Math.round(amount * 4),
      sum = parts.reduce((a, b) => a + b[1], 0);
    return parts.map((p, j) => {
      let q = j === parts.length - 1 ? left : Math.min(left, Math.round((p[1] / sum) * amount * 4));
      left -= q;
      return [p[0], q / 4];
    });
  };
  const a = allocate(plan, ieltsHours)
    .filter((p) => p[1] > 0)
    .map((p) =>
      makeTask(
        'IELTS',
        p[0],
        p[1],
        p[0].includes('Writing') || p[0].includes('Grammar') || p[0].includes('Listening')
          ? 'Tinggi'
          : 'Sedang',
      ),
    );
  const cp = previousCareer.length
    ? previousCareer.map((t) => [t.title, Math.max(0.25, n(t.plan))])
    : [
        ['Riset role & skill gap', 1],
        ['Bangun bukti portofolio', 1.5],
        ['CV / LinkedIn / interview', 0.5],
      ];
  const b = allocate(cp, totalHours - ieltsHours)
    .filter((p) => p[1] > 0)
    .map((p) => makeTask('Karier', p[0], p[1], 'Sedang'));
  return [...a, ...b];
}

function initRoadWeek(w, k, prev) {
  const i = roadIndex(k);
  if (i < 0) return w;
  const target = prev && prev.target >= 10 && prev.target <= 12 ? prev.target : 11;
  const ih = Math.round(target * (i >= 35 ? 0.8 : 0.72) * 4) / 4;
  w.target = target;
  w.focusIELTS = roadWeeks[i][0];
  w.tasks = roadmapTasks(i, target, ih, prev?.tasks?.filter((t) => t.category === 'Karier') || []);
  return w;
}

function dayLeft() {
  const d = Math.ceil(
    (Date.parse(roadmapState().examDate + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) /
      86400000,
  );
  return d;
}

const trackerDefs = {
  errors: {
    title: 'Personal grammar error log',
    sub: 'Temukan pola kesalahan, koreksi dan uji ulang. Jangan berhenti setelah membaca koreksi.',
    add: 'Tambah error',
    fields: [
      ['date', 'Tanggal', 'date'],
      [
        'category',
        'Kategori',
        'select',
        [
          'Sentence structure',
          'Tenses',
          'Agreement',
          'Articles & nouns',
          'Clauses',
          'Complex sentences',
          'Prepositions',
          'Vocabulary',
          'Lainnya',
        ],
      ],
      ['original', 'Kalimat yang salah', 'textarea'],
      ['corrected', 'Kalimat yang benar', 'textarea'],
      ['rule', 'Aturan / alasan koreksi', 'textarea'],
      ['example', 'Kalimat baru buatan sendiri', 'textarea'],
      ['review', 'Tanggal uji ulang', 'date'],
      ['status', 'Status', 'select', ['Perlu latihan', 'Sudah dikoreksi', 'Lulus uji ulang']],
    ],
    key: 'original',
  },
  writing: {
    title: 'Writing feedback tracker',
    sub: 'Simpan tulisan, empat skor kriteria, feedback dan versi revisi untuk melihat perubahan.',
    add: 'Tambah writing',
    fields: [
      ['date', 'Tanggal', 'date'],
      ['title', 'Topik / sumber', 'text'],
      ['type', 'Jenis', 'select', ['Task 1 Academic', 'Task 2', 'Paragraf grammar']],
      ['draft', 'Draft atau tautan', 'textarea'],
      ['task', 'Task Achievement / Response (band)', 'band'],
      ['coherence', 'Coherence & Cohesion (band)', 'band'],
      ['lexical', 'Lexical Resource (band)', 'band'],
      ['grammar', 'Grammatical Range & Accuracy (band)', 'band'],
      ['feedback', 'Feedback (catat sumber penilaian)', 'textarea'],
      ['revision', 'Versi revisi / tautan', 'textarea'],
      ['next', 'Perbaikan berikutnya', 'textarea'],
      [
        'status',
        'Status',
        'select',
        ['Draft', 'Menunggu feedback', 'Feedback diterima', 'Sudah direvisi'],
      ],
    ],
    key: 'title',
  },
  cambridge: {
    title: 'Cambridge practice tracker',
    sub: 'Catat buku, test, jenis latihan, skor aktual, dan kesalahan. Band diisi sesuai hasil/kunci latihan.',
    add: 'Tambah practice',
    fields: [
      ['date', 'Tanggal', 'date'],
      ['book', 'Buku / volume (mis. Cambridge IELTS 18)', 'text'],
      ['test', 'Test / section / passage', 'text'],
      ['skill', 'Skill', 'select', ['Listening', 'Reading', 'Writing', 'Speaking', 'Full mock']],
      ['minutes', 'Durasi (menit)', 'number'],
      ['raw', 'Jumlah benar (opsional)', 'number'],
      ['max', 'Jumlah soal (opsional)', 'number'],
      ['band', 'Band latihan (opsional)', 'band'],
      ['feedback', 'Kesalahan & analisis', 'textarea'],
      ['next', 'Latihan ulang / langkah berikutnya', 'textarea'],
      ['status', 'Status', 'select', ['Direncanakan', 'Dikerjakan', 'Selesai', 'Diulang']],
    ],
    key: 'book',
  },
};

function monthKey(i) {
  return '2027-' + String(i + 1).padStart(2, '0');
}

function monthScore(i) {
  const k = monthKey(i),
    logged = latestMock(workspace.state.practice?.weeklyMocks || {}, k),
    entry = roadmapState().monthly[k];
  if (logged) return { score: overall(mockScores(logged)), source: 'Mock · ' + logged.date };
  if (entry) {
    const score = bandOverall({
      scores: entry.scores || {},
    });
    if (score !== null)
      return {
        score,
        source: 'Assessment bulanan',
      };
  }
  const weeks = Object.keys(workspace.state.weeks)
    .filter((x) => x.startsWith(k))
    .sort()
    .reverse();
  for (const w of weeks) {
    const score = bandOverall(workspace.state.weeks[w]);
    if (score !== null)
      return {
        score,
        source: 'Skor mingguan ' + range(w),
      };
  }
  return null;
}

export {
  ROAD_START,
  dayLeft,
  grammarUnits,
  initRoadWeek,
  migrateRoad,
  monthKey,
  monthNames,
  monthScore,
  monthTargets,
  phases,
  roadDate,
  roadIndex,
  roadWeeks,
  roadmapState,
  roadmapTasks,
  skillTargets,
  trackerDefs,
};
