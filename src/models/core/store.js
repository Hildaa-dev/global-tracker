import { initRoadWeek, migrateRoad } from '../plan/roadmap.js';
import { skills } from '../plan/scores.js';
import { makeTask } from '../plan/tasks.js';
import { KEY, uid } from '../shared/values.js';
import { workspace } from './runtime.js';

const types = [
  'Writing Task 1',
  'Writing Task 2',
  'Grammar',
  'Listening',
  'Reading',
  'Speaking',
  'Mock test',
];

const priorities = ['Tinggi', 'Sedang', 'Rendah'];

const checks = [
  'Skill inti sesuai lowongan',
  'Bukti proyek siap ditunjukkan',
  'CV bahasa Inggris disesuaikan',
  'LinkedIn diperbarui',
  'Latihan interview selesai',
  'Target kompensasi terdefinisi',
  'Lowongan target teridentifikasi',
];

const roleSeeds = [
  [
    'Learning Designer / Developer',
    'Instructional design, learning objectives, assessment, evaluasi hasil belajar, authoring tool.',
    'Redesign satu modul microlearning; tunjukkan learning objective, assessment dan alasan desain.',
  ],
  [
    'EdTech / AI',
    'AI product discovery, evaluasi output AI, data pembelajaran, prototyping.',
    'Prototype tutor berbasis AI dengan rubric evaluasi dan demo alur belajar.',
  ],
  [
    'Technical / Business Operations',
    'Process mapping, analytics, SQL/BI, automasi workflow, komunikasi stakeholder.',
    'Dashboard operasional atau automation case study dengan dampak dan metrik.',
  ],
  [
    'Full-stack Products',
    'Frontend, backend API, database, autentikasi, testing, deployment.',
    'Ship produk kecil end-to-end; tulis dokumentasi, keputusan teknis dan hasil pengujian.',
  ],
  [
    'Web3 Apps',
    'Dasar smart contract, wallet integration, keamanan, testing, UX on-chain.',
    'Bangun prototipe dApp di testnet; sertakan demo, dokumentasi risiko dan pengujian.',
  ],
];

function newRole(name, gap = '', next = '') {
  return {
    id: uid(),
    name,
    gap,
    evidence: '',
    cv: '',
    linkedin: '',
    interview: '',
    compensation: '',
    next,
    readiness: Array(checks.length).fill(false),
    priority: 'Sedang',
  };
}

function defaults() {
  const roles = roleSeeds.map((r) => newRole(...r));
  roles[0].priority = 'Tinggi';
  return {
    version: 1,
    weeks: {},
    roles,
    projects: [],
    selectedRole: roles[0].id,
  };
}

function newWeek(prev) {
  return {
    target: prev?.target ?? 11,
    level: prev?.level ?? 'B1 (EF SET, 9 Okt 2026)',
    focusIELTS: prev?.focusIELTS ?? 'Writing Task 2 & grammar accuracy',
    focusRole: prev?.focusRole ?? workspace.state.roles[0].id,
    tasks: prev?.tasks?.map((t) => ({
      ...t,
      id: uid(),
      actual: 0,
      done: false,
    })) ?? [
      makeTask('IELTS', 'Writing Task 2 — esai + revisi', 2, 'Tinggi'),
      makeTask('IELTS', 'Grammar — error log & sentence drills', 1.5, 'Tinggi'),
      makeTask('IELTS', 'Writing Task 1 — struktur & overview', 1, 'Tinggi'),
      makeTask('IELTS', 'Reading & Listening — latihan terukur', 1.5),
      makeTask('IELTS', 'Speaking — rekam jawaban', 0.5),
      makeTask('Karier', 'Riset lowongan & skill gap', 1, 'Tinggi'),
      makeTask('Karier', 'Bangun bukti portofolio', 2, 'Tinggi'),
      makeTask('Karier', 'CV, LinkedIn & interview English', 1.5),
    ],
    scores: Object.fromEntries(skills.map((s) => [s, ''])),
    logs: [],
    win: '',
    blocker: '',
    next: '',
  };
}

function getWeek() {
  if (!workspace.state.weeks[workspace.week]) {
    const prev = Object.keys(workspace.state.weeks)
      .filter((k) => k < workspace.week)
      .sort()
      .pop();
    workspace.state.weeks[workspace.week] = initRoadWeek(
      newWeek(prev ? workspace.state.weeks[prev] : null),
      workspace.week,
      prev ? workspace.state.weeks[prev] : null,
    );
  }
  return workspace.state.weeks[workspace.week];
}

function validState(v) {
  return (
    v &&
    v.version === 1 &&
    v.weeks &&
    typeof v.weeks === 'object' &&
    !Array.isArray(v.weeks) &&
    Array.isArray(v.roles) &&
    v.roles.length > 0 &&
    v.roles.every(
      (r) =>
        typeof r.id === 'string' &&
        typeof r.name === 'string' &&
        Array.isArray(r.readiness) &&
        r.readiness.length === checks.length,
    ) &&
    Array.isArray(v.projects) &&
    Object.entries(v.weeks).every(
      ([k, w]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(k) &&
        w &&
        Array.isArray(w.tasks) &&
        Array.isArray(w.logs) &&
        w.scores &&
        typeof w.target === 'number',
    )
  );
}

function persistWorkspace() {
  migrateRoad(workspace.state);
  localStorage.setItem(KEY, JSON.stringify(workspace.state));
}

function readRawState() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function initCoreStore() {
  const raw = localStorage.getItem(KEY);
  const loaded = raw === null ? defaults() : JSON.parse(raw);
  if (!validState(loaded)) throw Error('Data lokal tidak valid.');
  workspace.state = loaded;
  migrateRoad(workspace.state);
}

function readPreference(key) {
  return localStorage.getItem(key);
}

function storePreference(key, value) {
  localStorage.setItem(key, value);
}

export {
  checks,
  defaults,
  getWeek,
  initCoreStore,
  newRole,
  newWeek,
  persistWorkspace,
  priorities,
  readPreference,
  readRawState,
  storePreference,
  types,
  validState,
};
