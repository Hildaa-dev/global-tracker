import { workspace } from '../core/runtime.js';
import { weakSkills } from '../practice/session.js';
import { dateKey, monday, shift, today } from '../shared/date.js';

const dailyKinds = [
  'Esai beasiswa',
  'Riset kampus',
  'Berkas beasiswa',
  'Grammar',
  'Listening',
  'Reading',
  'Writing',
  'Speaking',
  'Mock test',
  'Referensi IELTS',
  'Portfolio / project',
  'Interview practice',
  'CV / LinkedIn',
  'Riset lowongan',
  'Skill teknis',
  'Lainnya',
];

function dailyStore() {
  if (
    !workspace.state.dailyLog ||
    typeof workspace.state.dailyLog !== 'object' ||
    Array.isArray(workspace.state.dailyLog)
  )
    workspace.state.dailyLog = {};
  const x = workspace.state.dailyLog;
  if (!x.days || typeof x.days !== 'object' || Array.isArray(x.days)) x.days = {};
  if (!x.settings || typeof x.settings !== 'object') x.settings = {};
  x.settings.target = Math.max(5, Math.min(180, Number(x.settings.target) || 15));
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.settings.time || '')) x.settings.time = '20:00';
  if (typeof x.settings.enabled !== 'boolean') x.settings.enabled = true;
  return x;
}

function dailyDay(date, make = false) {
  const all = dailyStore().days;
  let d = all[date];
  if (!d || typeof d !== 'object') {
    if (!make)
      return {
        sessions: [],
        reflection: '',
        next: '',
        completed: false,
      };
    d = all[date] = {
      sessions: [],
      reflection: '',
      next: '',
      completed: false,
    };
  }
  if (!Array.isArray(d.sessions)) d.sessions = [];
  return d;
}

const dailySafeMs = (s) => Math.max(0, Number.isFinite(Number(s?.ms)) ? Number(s.ms) : 0);

function dailyMs(date) {
  return dailyDay(date).sessions.reduce((a, s) => a + dailySafeMs(s), 0);
}

function dailyActive(date) {
  const d = dailyDay(date);
  return dailyMs(date) >= 300000 || !!(d.completed && String(d.reflection || '').trim());
}

function dailyDuration(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000)),
    h = Math.floor(sec / 3600),
    m = Math.floor((sec % 3600) / 60),
    s = sec % 60;
  return (h ? h + ' jam ' : '') + m + ' m ' + String(s).padStart(2, '0') + ' d';
}

function dailyClockText(ms) {
  const sec = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');
}

function dailyWeekMs(k = monday()) {
  return Array.from(
    {
      length: 7,
    },
    (_, i) => dailyMs(shift(k, i)),
  ).reduce((a, b) => a + b, 0);
}

function dailyStreak() {
  const days = Object.keys(dailyStore().days)
    .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && k <= today() && dailyActive(k))
    .sort();
  let best = 0,
    run = 0,
    last = '';
  for (const k of days) {
    run = last && shift(last, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    last = k;
  }
  let current = 0,
    k = dailyActive(today()) ? today() : shift(today(), -1),
    activeSetDays = new Set(days);
  while (activeSetDays.has(k)) {
    current++;
    k = shift(k, -1);
  }
  return {
    current,
    best,
    total: days.length,
  };
}

function dailyHint() {
  const weak = weakSkills().find((x) => Number.isFinite(x.ratio) && x.ratio < 0.8);
  if (weak) {
    const s = weak.skill;
    return {
      skill: s,
      text:
        s === 'Listening'
          ? 'Dengarkan satu recording, catat 3 detail, lalu cek transkrip.'
          : s === 'Grammar'
            ? 'Pilih satu soal salah dari riwayat dan tulis 3 kalimat baru.'
            : 'Review 3 jawaban salah, cari bukti teks, lalu catat satu pola.',
    };
  }
  return {
    skill: 'Grammar + Listening',
    text: 'Ambil 5 menit Grammar atau Listening. Tulis satu hal yang baru dipahami dan satu contoh kalimat.',
  };
}

function dailyFind(date, id) {
  return dailyDay(date).sessions.find((s) => s.id === id);
}

function dailyRecord(date, meta, ms) {
  if (!Number.isFinite(ms) || ms <= 0) return;
  const d = dailyDay(date, true);
  let r = d.sessions.find((x) => x.id === meta.id);
  if (!r) {
    r = {
      ...meta,
      ms: 0,
      note: '',
      createdAt: Date.now(),
    };
    d.sessions.push(r);
  }
  r.ms = dailySafeMs(r) + ms;
}

function dailyAccrue(meta, delta) {
  const now = new Date(),
    prev = new Date(now.getTime() - delta),
    a = dateKey(prev),
    b = dateKey(now);
  if (a === b) dailyRecord(b, meta, delta);
  else {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(),
      first = Math.max(0, Math.min(delta, midnight - prev.getTime()));
    dailyRecord(a, meta, first);
    dailyRecord(b, meta, delta - first);
  }
}

export {
  dailyAccrue,
  dailyActive,
  dailyClockText,
  dailyDay,
  dailyDuration,
  dailyFind,
  dailyHint,
  dailyKinds,
  dailyMs,
  dailyRecord,
  dailySafeMs,
  dailyStore,
  dailyStreak,
  dailyWeekMs,
};
