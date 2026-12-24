import { shift } from '../shared/date.js';

export const dimensions = ['Listening', 'Reading', 'Writing', 'Speaking'];
export const scoreKeys = ['l', 'r', 'w', 's'];
// Aspirational checkpoints, not a conversion from EF SET.
export const targets = [
  [[4.5, 5.5, 5, 5.5], 'Diagnostic empat skill; tenses, ejaan dan dikte pendek.'],
  [[5, 6, 5.5, 6], 'Fondasi: subject–verb, articles, paraphrase dan jawaban utuh.'],
  [[5.5, 6.5, 5.5, 6], 'Listening Part 2/3, Reading T/F/NG, paragraph cohesion.'],
  [[6, 6.5, 6, 6.5], 'Task 1 overview, Task 2 argument, Speaking Part 2.'],
  [[6.5, 7, 6, 6.5], 'Latihan timed, distractors dan rewrite berdasarkan feedback.'],
  [[7, 7.5, 6.5, 7], 'Full mock konsisten, complex clauses yang akurat.'],
  [[7.5, 8, 6.5, 7], 'Akademik: inference, lecture, kolokasi dan struktur argumen.'],
  [[8, 8, 7, 7], 'Simulasi ujian lengkap, revisi Writing dengan penilai.'],
  [[8.5, 8.5, 7, 7.5], 'Stabilkan hasil pada beberapa mock baru dan independen.'],
  [[8.5, 8.5, 7.5, 7.5], 'Final readiness; perbaiki error berulang, jangan mengejar topik baru.'],
];
export function overall(scores) {
  return scores.length === 4 && scores.every((n) => Number.isFinite(n) && n >= 0 && n <= 9)
    ? Math.round(scores.reduce((a, b) => a + b, 0) / 2) / 2
    : null;
}
export function parseBand(value) {
  const raw = String(value ?? '').trim();
  if (/\b(?:[0-9]|[1-3][0-9]|40)\s*\/\s*40\b/.test(raw)) return null;
  const match = raw.match(/^(?:band\s*)?([0-9](?:[.,][05])?)(?:\s*\/\s*[^\d\s].*)?$/i);
  if (!match) return null;
  const n = Number(match[1].replace(',', '.'));
  return n <= 9 ? n : null;
}
export const mockScores = (record) => scoreKeys.map((k) => parseBand(record?.[k]));
export function monthTarget(date) {
  const i = Number(String(date).slice(5, 7)) - 1;
  return i >= 0 && i < targets.length ? targets[i] : targets[0];
}
export const mockWeeks = Array.from({ length: 21 }, (_, i) => shift('2027-01-04', i * 14));
export const scheduledWeek = (key) => mockWeeks.includes(key);
export function nextMock(date, records = {}, examDate = '2027-10-24') {
  const pending = mockWeeks
    .map((key) => ({ key, date: records[key]?.date || shift(key, 6) }))
    .filter((m) => records[m.key]?.status !== 'Selesai' && m.date <= examDate)
    .sort((a, b) => a.date.localeCompare(b.date));
  // Prefer current/future; expose overdue separately instead of blocking the next exam.
  const next = pending.find((m) => m.date >= date) || pending.at(-1);
  return next ? { ...next, overdue: pending.filter((m) => m.date < date).length } : null;
}
const actions = [
  'Periksa jenis kesalahan: spelling, angka, distractor, atau detail kuliah. Dikte 10 menit lalu uji segmen baru.',
  'Cek apakah salah di T/F/NG, headings atau paraphrase. Kerjakan passage baru dengan timer dan catat bukti jawaban.',
  'Minta feedback Task 1/2 berdasarkan empat kriteria. Catat grammar error, rewrite satu paragraf, lalu coba prompt baru.',
  'Rekam Part 2 dan Part 3; cek pengembangan ide, repetisi dan grammar. Minta penilai manusia untuk fluency dan pronunciation.',
];
export function analyzeMock(record) {
  const [goal] = monthTarget(record.date);
  const scores = mockScores(record);
  const rows = dimensions.map((name, i) => ({
    name,
    score: scores[i],
    goal: goal[i],
    gap: scores[i] === null ? null : goal[i] - scores[i],
    action: actions[i],
  }));
  const weak = rows.filter((r) => r.gap > 0).sort((a, b) => b.gap - a.gap);
  return {
    rows,
    weak,
    missing: rows.filter((r) => r.score === null),
    overall: overall(scores),
    target: overall(goal),
  };
}
export function latestMock(records, month = '') {
  return (
    Object.values(records || {})
      .filter(
        (r) =>
          r.status === 'Selesai' &&
          (!month || String(r.date).startsWith(month)) &&
          overall(mockScores(r)) !== null,
      )
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null
  );
}

export function latestScoredMock(records) {
  return (
    Object.values(records || {})
      .filter((r) => r.status === 'Selesai' && mockScores(r).some((n) => n !== null))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null
  );
}
