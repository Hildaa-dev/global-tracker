import { scholarshipUI, stopwatch, workspace } from '../core/runtime.js';
import { activeStudyContext } from '../daily/timer.js';
import { parseDate, today } from '../shared/date.js';
import { uid } from '../shared/values.js';

const shSections = [
  'Ringkasan',
  'Program',
  'Dokumen',
  'Esai',
  'Cerita',
  'Riset',
  'Wawancara',
  'Roadmap',
];

const shAreas = ['Bahasa', 'Dokumen', 'Esai', 'Riset', 'Rekomendasi', 'Wawancara', 'Program'];

const shEssay = [
  'Analisis pertanyaan',
  'Brainstorming',
  'Kerangka',
  'Draf awal',
  'Review isi',
  'Review grammar',
  'Feedback mentor',
  'Revisi',
  'Final',
];

const shWeights = {
  Akademik: 20,
  Pengalaman: 15,
  Karier: 20,
  Pendanaan: 15,
  'Peluang kerja setelah studi': 15,
  'Kesesuaian aturan pulang': 10,
  'Biaya hidup': 5,
};

const shSources = [
  'https://www.kyoto-u.ac.jp/en/education-campus/procedures/scholarships/mext',
  'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
  'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?detail=50076777',
];

function shSeed() {
  const plans = [
    [
      'MEXT',
      'University Recommendation · Special Selection',
      'Cek program khusus dan syarat mitra. Kyoto University mengumumkan General Program dihentikan mulai 2027. Cek juga jalur kedutaan.',
      'Cari satu program Special Selection dan cek syarat nominasi.',
    ],
    [
      'Erasmus Mundus',
      'Joint Masters',
      'Pendaftaran umumnya Oktober–Januari. Cek tanggal pendanaan dan syarat bahasa setiap konsorsium.',
      'Bandingkan dua program EdTech atau AI untuk pendidikan.',
    ],
    [
      'DAAD',
      'EPOS',
      'Periksa bukti dua tahun pengalaman relevan setelah S1 saat melamar. Konfirmasi apakah pengalaman mengajar diterima.',
      'Cek syarat pengalaman dan minta surat kerja dengan tanggal serta jam kerja.',
    ],
  ];
  const apps = plans.map(([name, route, notes, next], i) => ({
    id: 's' + i,
    name,
    route,
    next,
    notes,
    source: shSources[i],
    checked: '2026-12-24',
    year: '2028',
    priority: i === 2 ? 'Menengah' : 'Tinggi',
    stage: 'Riset',
    eligible: 'Belum dicek',
  }));
  const req = apps.flatMap((a, i) =>
    [
      'Verifikasi skor dan bukti bahasa',
      'Siapkan CV dan transkrip',
      i === 0 ? 'Tulis tujuan studi' : 'Tulis motivation letter',
      i === 0
        ? 'Tinjau research plan dengan calon pembimbing'
        : 'Teliti kurikulum dan kecocokan program',
      'Konfirmasi pemberi rekomendasi',
      'Latihan wawancara',
      'Verifikasi kelayakan dan deadline',
    ].map((name, j) => ({
      id: uid(),
      app: a.id,
      name,
      area: shAreas[j],
      stage: 'Belum mulai',
    })),
  );
  const docs = [
    'Academic CV',
    'Professional CV',
    'Ijazah dan transkrip Inggris',
    'Paspor',
    'Sertifikat IELTS',
    'Surat rekomendasi 1',
    'Surat rekomendasi 2',
    'Surat pengalaman kerja',
    'Research proposal',
    'Motivation letter',
    'Portofolio',
  ].map((name) => ({
    id: uid(),
    name,
    stage: 'Belum mulai',
    app: '',
  }));
  const stories = [
    'Mengajar coding lintas negara',
    'Loomi · microlearning Kotlin',
    'Global Track · latihan adaptif',
    'Pengalaman startup Singapura',
    'Mengajar siswa dengan kemampuan berbeda',
    'Akses pendidikan di daerah terpencil',
  ].map((name) => ({
    id: uid(),
    name,
  }));
  const road = [
    'Cek kelayakan dan pilih bidang',
    'Shortlist program dan CV akademik',
    'Kumpulkan cerita dan cari lab',
    'Susun proposal dan hubungi pemberi rekomendasi',
    'Tulis draf motivation letter',
    'Minta feedback dan cek terjemahan',
    'Finalisasi shortlist dan portofolio',
    'Verifikasi pengalaman kerja EPOS',
    'Cek dokumen dan latihan wawancara',
    'IELTS dan tinjau kesiapan berkas',
    'Kirim aplikasi sesuai tanggal program',
    'Pantau hasil dan siapkan wawancara',
  ].map((name, i) => ({
    id: uid(),
    name,
    date: '2027-' + String(i + 1).padStart(2, '0') + '-01',
    stage: 'Belum mulai',
  }));
  return {
    apps,
    req,
    docs,
    stories,
    road,
    essays: [],
    labs: [],
    interviews: [],
    weights: {
      ...shWeights,
    },
    hours: [6.5, 2.5, 2],
    logs: [],
  };
}

function scholarshipState() {
  return (workspace.state.scholarship8 ??= shSeed());
}

const shNames = {
  apps: 'Program',
  req: 'Persyaratan',
  docs: 'Dokumen',
  stories: 'Cerita',
  essays: 'Esai',
  labs: 'Riset',
  interviews: 'Wawancara',
  road: 'Roadmap',
};

const shStages = ['Belum mulai', 'Draf', 'Menunggu feedback', 'Revisi', 'Selesai', 'Tidak berlaku'];

function shPct(rs) {
  let valid = rs.filter((x) => x.stage !== 'Tidak berlaku');
  return valid.length
    ? Math.round((valid.filter((x) => x.stage === 'Selesai').length * 100) / valid.length)
    : null;
}

function shFit(a) {
  let sum = 0,
    w = 0;
  for (const [key, v] of Object.entries(scholarshipState().weights)) {
    if (!+v) continue;
    if (!+a[key]) return null;
    sum += a[key] * v;
    w += +v;
  }
  return w ? Math.round((20 * sum) / w) : null;
}

const shDays = (d) => Math.round((parseDate(d) - parseDate(today())) / 86400000);

function shFocus() {
  const data = scholarshipState(),
    open = data.apps.filter(
      (a) =>
        !['Dikirim', 'Diterima', 'Ditolak', 'Arsip'].includes(a.stage) &&
        a.eligible !== 'Tidak sesuai',
    );
  const tasks = ['apps', 'req', 'docs', 'essays', 'labs', 'interviews']
    .flatMap((k) =>
      data[k]
        .filter(
          (x) =>
            x.date &&
            shDays(x.date) >= 0 &&
            !['Selesai', 'Tidak berlaku'].includes(x.stage) &&
            (k === 'apps' ? open.includes(x) : !x.app || open.some((a) => a.id === x.app)),
        )
        .map((x) => ({
          k,
          x,
        })),
    )
    .sort((a, b) => a.x.date.localeCompare(b.x.date));
  if (tasks[0] && shDays(tasks[0].x.date) <= 21) return tasks[0];
  const plan = data.road.find(
    (x) =>
      x.date?.slice(0, 7) === today().slice(0, 7) &&
      !['Selesai', 'Tidak berlaku'].includes(x.stage),
  );
  if (plan)
    return {
      k: 'road',
      x: plan,
    };
  const a = open.sort(
    (a, b) =>
      ['Tinggi', 'Menengah', 'Rendah'].indexOf(a.priority) -
      ['Tinggi', 'Menengah', 'Rendah'].indexOf(b.priority),
  )[0];
  return a
    ? {
        k: 'apps',
        x: a,
      }
    : tasks[0];
}

function scholarshipContext() {
  if (workspace.tab === 'scholar' && stopwatch.session)
    return {
      ...stopwatch.session.meta,
      id: stopwatch.session.meta.id + '-sh-' + scholarshipUI.shView,
      category: 'Beasiswa',
      skill: scholarshipUI.shView,
      title: 'Beasiswa · ' + scholarshipUI.shView,
    };
  return activeStudyContext();
}

export {
  scholarshipContext,
  scholarshipState,
  shAreas,
  shDays,
  shEssay,
  shFit,
  shFocus,
  shNames,
  shPct,
  shSections,
  shStages,
  shWeights,
};
