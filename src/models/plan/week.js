import { workspace } from '../core/runtime.js';
import { getWeek } from '../core/store.js';
import { BANK, isVisibleSet } from '../practice/bank.js';
import { practiceAttempts } from '../practice/session.js';
import { roleBy } from '../shared/ui.js';
import { ROAD_START, roadIndex, roadWeeks } from './roadmap.js';

function guideState(w = getWeek()) {
  if (!w.guide || typeof w.guide !== 'object' || Array.isArray(w.guide)) w.guide = {};
  const g = w.guide;
  if (!['normal', 'light'].includes(g.mode)) g.mode = 'normal';
  g.done ??= {};
  g.edits ??= {};
  return g;
}

function guideSkill(i) {
  if (i < 8) return 'Grammar';
  if ([14, 19, 28, 35, 37, 39].includes(i)) return 'Listening';
  if ([15, 20].includes(i)) return 'Reading';
  if ([21, 22, 30].includes(i)) return 'Speaking';
  if ([16, 25, 31, 33, 34, 38, 41].includes(i)) return 'Mock';
  return 'Writing';
}

function guideSet(skill, i) {
  if (skill === 'Mock') return null;
  let sets = BANK.filter((s) => s.skill === skill && isVisibleSet(s));
  if (skill === 'Writing') {
    const t1 = [10, 11, 26].includes(i);
    sets = sets.filter((s) => (t1 ? /Task 1/i.test(s.title) : /Task 2/i.test(s.title)));
  }
  if (!sets.length) return null;
  if (i < 8) {
    const m = sets.filter((s) => s.level === 'Easy');
    if (m.length) sets = m;
  }
  const fresh = sets.filter((s) => !practiceAttempts().some((a) => a.set === s.id));
  const pool = fresh.length ? fresh : sets;
  return pool[Math.max(0, i) % pool.length];
}

function guideCareerStep(i, w) {
  const r = roleBy(w.focusRole);
  if (r.name !== 'Learning Designer / Developer' && r.name !== 'EdTech / AI')
    return {
      name: 'Majukan satu bukti proyek',
      desc:
        r.next ||
        'Pilih satu requirement dari role fokus dan buat bukti kecil yang bisa ditunjukkan.',
      kind: 'career',
      time: '30–45 menit',
    };
  if (i < 0)
    return {
      name: 'Kenali satu project flagship',
      desc: 'Baca brief Loomi v2. Tulis satu masalah siswa yang pernah lo temui saat mengajar.',
      kind: 'loomi',
      time: '20–30 menit',
    };
  const blocks = [
    [
      'Tentukan satu masalah belajar',
      'Tulis persona siswa, masalah algoritma dan satu learning objective yang terukur.',
    ],
    [
      'Buat storyboard pendek',
      'Susun alur satu modul microlearning Loomi: contoh, latihan, feedback.',
    ],
    [
      'Bangun satu aktivitas belajar',
      'Buat satu prototype latihan dan susun lima soal untuk mengukur tujuan belajar.',
    ],
    [
      'Dokumentasikan Loomi v2',
      'Tulis problem, keputusan desain, hasil uji dan keterbatasan dalam English.',
    ],
  ];
  if (i < 4)
    return {
      ...{
        name: blocks[i][0],
        desc: blocks[i][1],
      },
      kind: 'loomi',
      time: '30–45 menit',
    };
  const analytics = [
    ['Siapkan data latihan sintetis', 'Buat tabel learner ID anonim, percobaan, hasil dan topik.'],
    [
      'Cari satu pola kesalahan',
      'Gunakan spreadsheet atau SQL untuk membandingkan akurasi antar topik.',
    ],
    [
      'Buat dashboard sederhana',
      'Tampilkan mastery dan satu rekomendasi intervensi yang bisa diuji.',
    ],
    ['Tulis case study analitik', 'Jelaskan temuan, keterbatasan data sintetis dan demo workflow.'],
  ];
  if (i < 8)
    return {
      name: analytics[i - 4][0],
      desc: analytics[i - 4][1],
      kind: 'intervention',
      time: '30–45 menit',
    };
  const ops = [
    [
      'Petakan satu workflow',
      'Pilih ticket support kelas. Gambarkan input, langkah manual, output dan risiko.',
    ],
    ['Buat automation kecil', 'Hubungkan satu trigger ke satu action. Gunakan dummy data.'],
    ['Uji dan ukur outcome', 'Uji skenario normal dan error; dokumentasikan human review.'],
    ['Tulis SOP dan demo', 'Catat cara menjalankan, hasil uji, limitasi dan langkah berikut.'],
  ];
  if (i < 12)
    return {
      name: ops[i - 8][0],
      desc: ops[i - 8][1],
      kind: 'automation',
      time: '30–45 menit',
    };
  if (i >= 35)
    return {
      name: 'Jaga karier tetap berjalan',
      desc: 'Cek satu lowongan high-fit atau rapikan satu kalimat portfolio. Sisakan energi untuk IELTS.',
      kind: 'radar',
      time: '15–20 menit',
    };
  const rotation = [
    [
      'Rapikan satu bukti portfolio',
      'Pilih satu case study dan perjelas masalah, tindakan, hasil, serta link demo.',
      'career',
    ],
    [
      'Latihan satu interview',
      'Jawab satu pertanyaan English selama 2–3 menit, lalu catat satu perbaikan.',
      'interview',
    ],
    [
      'Periksa satu lowongan',
      'Verifikasi eligibility Indonesia, gaji dan satu skill gap; simpan hanya jika relevan.',
      'radar',
    ],
    [
      'Perbaiki satu poin CV',
      'Tulis bullet berbasis bukti, tanpa mengarang metrik; cocokkan dengan role target.',
      'career',
    ],
  ];
  const p = rotation[(i - 12) % rotation.length];
  return {
    name: p[0],
    desc: p[1],
    kind: p[2],
    time: '30 menit',
  };
}

function weeklyTaskPlan(w = getWeek()) {
  const i = roadIndex(workspace.week),
    g = guideState(w),
    before = workspace.week < ROAD_START,
    skill = guideSkill(i < 0 ? (before ? -1 : 41) : i),
    set = guideSet(skill, i);
  const weeklyFocus =
    i >= 0 ? roadWeeks[i][0] : before ? 'Pemanasan grammar & listening' : 'Review & latihan ringan';
  const roadDetail =
    i >= 0
      ? roadWeeks[i][1]
      : before
        ? 'Kenali titik awal: tulis lima kalimat tentang pekerjaan lo dan tandai grammar yang masih ragu.'
        : 'Pilih satu kelemahan dari hasil latihan terakhir; ulangi tanpa menambah target baru.';
  let extra = skill === 'Listening' ? 'Grammar' : 'Listening';
  if (i >= 8 && skill !== 'Writing' && skill !== 'Mock') extra = 'Writing';
  const extraSet = guideSet(extra, i + 2),
    career = guideCareerStep(i < 0 ? (before ? -1 : 41) : i, w);
  const steps = [
    {
      id: 'ielts',
      group: 'IELTS',
      name: weeklyFocus,
      desc: roadDetail,
      kind: set ? 'practice' : 'ielts',
      set: set?.id,
      time: set ? set.minutes + ' menit untuk mulai' : '20–30 menit untuk mulai',
    },
    {
      id: 'career',
      group: 'Karier',
      ...career,
    },
    {
      id: 'extra',
      group: 'IELTS',
      name:
        extra === 'Listening'
          ? 'Dengarkan dan pahami satu audio'
          : extra === 'Writing'
            ? 'Tulis satu paragraf dan revisi'
            : 'Perbaiki satu pola grammar',
      desc:
        extra === 'Listening'
          ? 'Dengarkan satu latihan, cek transkrip, dan catat tiga bagian yang terlewat.'
          : extra === 'Writing'
            ? 'Pilih satu prompt, tulis argument paragraph, periksa grammar dan perbaiki satu kalimat.'
            : 'Kerjakan satu drill; pilih tiga kesalahan dan buat contoh baru.',
      kind: 'practice',
      set: extraSet?.id,
      time: extraSet ? extraSet.minutes + ' menit untuk mulai' : '20 menit',
    },
    {
      id: 'reflect',
      group: 'Review',
      name: 'Review 5 menit',
      desc: 'Catat satu hal yang makin mudah, satu hambatan, dan satu langkah untuk minggu depan.',
      kind: 'review',
      time: '5 menit',
    },
  ];
  return steps.map((s) => ({
    ...s,
    ...(g.edits[s.id] || {}),
  }));
}

export { guideState, weeklyTaskPlan };
