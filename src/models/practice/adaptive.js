import { BANK } from './bank.js';
import { getPrompt, source } from './explanations.js';
import { lessonKey } from './lessons.js';
import { practiceState } from './resources.js';
import { getSet } from './session.js';
import { today } from '../shared/date.js';

const adaptiveStore = () =>
  (practiceState().learning7 ??= {
    topics: {},
    days: {},
    mode: 1,
  });

const adaptiveId = (s, q) => JSON.stringify([s.skill, s.level, lessonKey(s, q)]);

function adaptiveSignature(s, q) {
  const ctx = source(s, q);
  return JSON.stringify([
    s.skill,
    getPrompt(q).trim().toLowerCase(),
    ctx.audio || ctx.ps?.map((p) => p[1]) || '',
  ]);
}

const adaptivePool = new Map();

const adaptivePct = (r) => Math.round((100 * r.hits) / r.n);

function skillProgress() {
  const rows = new Map(),
    st = adaptiveStore(),
    prior = new Map();
  for (const t of Object.values(st.topics))
    for (const z of t.runs) for (const sig of z.used) if (!prior.has(sig)) prior.set(sig, z.time);
  for (const a of [...practiceState().attempts].sort((a, b) => a.time - b.time)) {
    const s = getSet(a.set);
    if (!s?.questions) continue;
    const buckets = new Map();
    (a.details || []).forEach((d, i) => {
      const q = s.questions[i];
      if (!q || typeof d?.correct !== 'boolean') return;
      const k = adaptiveId(s, q);
      if (!rows.has(k))
        rows.set(k, {
          k,
          s,
          q,
          i,
          title: lessonKey(s, q),
          seen: new Set(),
          tests: [],
          miss: 0,
        });
      const r = rows.get(k),
        sig = adaptiveSignature(s, q);
      if (!d.correct) {
        r.miss++;
        r.s = s;
        r.q = q;
        r.i = i;
      }
      if (r.seen.has(sig) || (r.tests.length && prior.get(sig) < a.time)) return;
      r.seen.add(sig);
      const z = buckets.get(k) || {
        date: a.date,
        time: a.time || 0,
        n: 0,
        hits: 0,
      };
      z.n++;
      z.hits += +d.correct;
      buckets.set(k, z);
    });
    for (const [k, v] of buckets) rows.get(k).tests.push(v);
  }
  for (const r of rows.values()) {
    const t = st.topics[r.k] || {
      runs: [],
    };
    r.t = t;
    for (const run of t.runs) for (const sig of run.used) r.seen.add(sig);
    if (!r.tests.length) {
      rows.delete(r.k);
      continue;
    }
    r.base = r.tests[0];
    r.all = [...r.tests, ...t.runs.filter((z) => z.n)].sort((a, b) => a.time - b.time);
    r.last = r.all.at(-1);
    r.next = t.due || null;
    r.due = r.next && r.next <= today();
    r.score = adaptivePct(r.last);
    const three = r.all.filter((z) => z.n >= 3).slice(-3);
    r.master =
      three.length === 3 &&
      new Set(three.map((z) => z.date)).size === 3 &&
      three.every((z) => z.hits / z.n >= 0.9) &&
      three.some((z) => z.retention) &&
      r.score >= 90;
    r.status = r.master
      ? 'Dikuasai'
      : r.last.n < 3
        ? 'Data terbatas'
        : r.score < 50
          ? 'Fondasi'
          : r.score < 70
            ? 'Berkembang'
            : r.score < 80
              ? 'Membaik'
              : r.score < 90
                ? 'Mahir'
                : 'Kandidat penguasaan';
  }
  return [...rows.values()].sort(
    (a, b) =>
      Number(!!b.due) - Number(!!a.due) ||
      Number(a.master) - Number(b.master) ||
      a.score - b.score ||
      b.miss - a.miss,
  );
}

function adaptiveTopic(r) {
  return (adaptiveStore().topics[r.k] ??= {
    runs: [],
  });
}

function dailyFocus() {
  const rows = skillProgress(),
    st = adaptiveStore(),
    day = (st.days[today()] ??= {
      done: {},
    }),
    m = day.mode ?? st.mode;
  const focus =
    rows.find((r) => r.k === day.focus) ||
    rows.find((r) => r.due) ||
    rows.find((r) => r.miss && !r.t.start && !r.master) ||
    rows.find((r) => r.miss && !r.master && !r.next);
  if (focus) day.focus = focus.k;
  return { rows, day, m, focus };
}

function indexAdaptiveQuestions() {
  adaptivePool.clear();
  for (const s of BANK.filter((s) => s.questions && !s.legacySource))
    s.questions.forEach((q, i) => {
      const k = adaptiveId(s, q);
      if (!adaptivePool.has(k)) adaptivePool.set(k, []);
      adaptivePool.get(k).push({
        s,
        q,
        i,
        sig: adaptiveSignature(s, q),
      });
    });
}

export {
  adaptiveId,
  adaptivePct,
  adaptivePool,
  adaptiveSignature,
  adaptiveStore,
  adaptiveTopic,
  dailyFocus,
  indexAdaptiveQuestions,
  skillProgress,
};
