import videos from '../../data/studio/course.json' with { type: 'json' };
export const levels = ['B1', 'B2', 'C1', 'C2'];
export function playlist(level) {
  return videos.filter((v) => v.level === level);
}
export function currentLevel() {
  return videos.find((v) => v.id === youtubeState().selected)?.level;
}
export function openLesson(id) {
  const item = videos.find((v) => v.id === id);
  if (!item) return false;
  const state = youtubeState(),
    cue = guidedCues(id)[0];
  state.selected = id;
  state.ranges[id] = { start: cue.start, end: cue.end };
  return true;
}
export function completedVideo(id) {
  const cue = guidedCues(id)[0];
  return !!youtubeState().entries[clipKey(id, cue)]?.completed;
}
import { transcript } from '../listening/transcripts.js';
import { studio, mark } from './state.js';
import { assess, parseCues } from './media.js';
import { tokenize } from '../listening/compare.js';
import { today } from '../shared/date.js';

// Public, spoken-language learning videos published by the channels shown.
// External players stay on YouTube. The guided clips use short attributed excerpts.
export const catalog = [
  {
    id: 'P2jvBE6DiHo',
    title: 'How quickly can you learn English?',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Catat tiga cara meningkatkan kemampuan bahasa. Pilih satu segmen pendek untuk dikte.',
  },
  {
    id: 'tyvMjvvrq74',
    title: 'Artificial intelligence: what can and can’t it do?',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Catat satu kemampuan dan satu keterbatasan AI yang dibahas. Ringkas dengan kalimat sendiri.',
  },
  {
    id: 'WsalKKtxbfs',
    title: 'IELTS Listening · IELTS Prepare (Episode 5)',
    channel: 'IELTS by IDP',
    level: 'B2–C1',
    task: 'Dengarkan strategi menghadapi distractors dan Part 4. Tulis strategi yang bisa lo terapkan.',
  },
  {
    id: 'HSvEUWsKA7Q',
    title: 'Five top tips to improve your IELTS Listening score',
    channel: 'IELTS by IDP',
    level: 'B1–B2',
    task: 'Tulis lima tips yang disampaikan. Periksa kembali dengan sumber resmi terbaru.',
  },
  {
    id: 'WR9_nsLyaEY',
    title: "Let's Learn English · Lesson 1",
    channel: 'VOA Learning English',
    level: 'A2–B1',
    task: 'Tulis satu dialog pendek dan ulangi ekspresinya.',
  },
  {
    id: '1-U7o9xjWQc',
    title: "Let's Learn English · Lesson 2",
    channel: 'VOA Learning English',
    level: 'A2–B1',
    task: 'Dengarkan percakapan dan catat frasa sehari-hari.',
  },
  {
    id: 'N5dKOWSHils',
    title: 'Real English conversation',
    channel: 'Speak English with Vanessa',
    level: 'B1–B2',
    task: 'Pilih 10–20 detik percakapan natural, lalu shadowing.',
  },
  {
    id: 'LdVSAmOZ2jg',
    title: 'Speak English with me',
    channel: 'Speak English with Vanessa',
    level: 'B1–B2',
    task: 'Tulis ekspresi yang berguna untuk speaking.',
  },
  {
    id: '1iHeeMlOsyc',
    title: 'Why do we forget?',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Cari ide utama dan detail; catat kolokasi akademik.',
  },
  {
    id: 'wkjSBC-_bDA',
    title: 'How do you learn to speak a language?',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Dengarkan dialog dua pembicara dan ambil tiga frasa tentang pembelajaran bahasa.',
  },
  {
    id: 'fcN0BXzK8bg',
    title: '6 Minute English · Language box set',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Pilih satu episode dari chapter video dan latih satu segmen pendek.',
  },
  {
    id: 'nOOm36nz_jY',
    title: '6 Minute English · English language box set',
    channel: 'BBC Learning English',
    level: 'B1–B2',
    task: 'Pilih chapter slang atau punctuation dan catat ekspresi yang dapat digunakan.',
  },
  {
    id: 'u3CJs0etXkw',
    title: 'Types of Clauses: Advanced English Grammar',
    channel: 'JenniferESL',
    level: 'B2–C1',
    task: 'Bedakan jenis klausa yang dijelaskan; tulis ulang contoh menggunakan ide sendiri.',
  },
  {
    id: 'WWiDdXSoRxI',
    title: 'What makes American English sound American?',
    channel: 'Rachel’s English',
    level: 'B2–C1',
    task: 'Amati connected speech dan catat kata yang sulit dipisahkan saat diucapkan.',
    referencePage: 'https://rachelsenglish.com/what-makes-american-english-sound-american/',
  },
  {
    id: 'L9dvpYvuDss',
    title: 'Beginner Listening Comprehension Practice',
    channel: 'EnglishClass101',
    level: 'A2–B1',
    task: 'Latih percakapan sehari-hari, fokus pada informasi spesifik.',
  },
  {
    id: 'JtSagQoXdZI',
    title: 'English Listening Practice · Story + Dictation',
    channel: 'mmmEnglish',
    level: 'B1–B2',
    task: 'Dikte satu potongan cerita lalu bandingkan dengan teks yang diberikan guru.',
  },
  {
    id: 'iWDKsHm6gTA',
    title: 'How languages evolve',
    channel: 'TED-Ed',
    level: 'B2–C1',
    task: 'Ringkas satu ide akademik; cek vocabulary dari konteks.',
  },
  {
    id: '_Z_FOtfKyfo',
    title: 'What makes a language a language?',
    channel: 'TED-Ed',
    level: 'B2–C1',
    task: 'Tulis dua argumen utama dan satu contoh yang disampaikan narator.',
  },
];
export const channels = [
  [
    'BBC Learning English',
    'https://www.bbc.co.uk/learningenglish/',
    'Grammar · vocabulary · berita',
  ],
  [
    'EnglishClass101',
    'https://www.youtube.com/channel/UCeTVoczn9NOZA9blls3YgUg',
    'Dialog · business English',
  ],
  [
    'JenniferESL',
    'https://www.youtube.com/results?search_query=JenniferESL',
    'Grammar · dasar hingga lanjutan',
  ],
  ['Englishvit', 'https://www.youtube.com/channel/UCvgKznCQF0tigNKcLTZt74w', 'Grammar · idiom'],
  [
    'English with Lucy',
    'https://www.youtube.com/results?search_query=English+with+Lucy',
    'British English · vocabulary',
  ],
  [
    'Rachel’s English',
    'https://www.youtube.com/results?search_query=Rachel%27s+English',
    'American pronunciation',
  ],
  ['mmmEnglish', 'https://www.youtube.com/results?search_query=mmmEnglish', 'Stress · ritme'],
  [
    'Speak English with Vanessa',
    'https://www.youtube.com/results?search_query=Speak+English+with+Vanessa',
    'Natural conversation',
  ],
  [
    'Learn English with TV Series',
    'https://www.youtube.com/results?search_query=Learn+English+with+TV+Series',
    'Natural expressions',
  ],
  ['VOA Learning English', 'https://learningenglish.voanews.com/', 'Listening tempo pelan'],
  ['TED-Ed', 'https://www.youtube.com/results?search_query=TED-Ed', 'Topik akademik'],
  ['IELTS by IDP', 'https://ielts.idp.com/prepare', 'IELTS strategy'],
];
const idPattern = /^[A-Za-z0-9_-]{11}$/;
const youtubeHosts = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
]);
export function parseVideoId(input) {
  if (typeof input !== 'string') return null;
  const value = input.trim();
  if (idPattern.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    let id;
    if (url.hostname === 'youtu.be') id = url.pathname.split('/')[1];
    else if (youtubeHosts.has(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      else if (/^\/(embed|shorts|live)\//.test(url.pathname)) id = url.pathname.split('/')[2];
    }
    return idPattern.test(id || '') ? id : null;
  } catch {
    return null;
  }
}
export function parseTimestamp(input) {
  const raw = String(input ?? '').trim();
  if (!/^\d{1,5}(?::\d{1,2}){0,2}$/.test(raw)) return null;
  const parts = raw.split(':').map(Number);
  if (parts.slice(1).some((part) => part >= 60)) return null;
  const seconds = parts.reduce((total, part) => total * 60 + part, 0);
  return seconds <= 43200 ? seconds : null;
}
export function parseRange(start, end) {
  const a = parseTimestamp(start);
  const b = String(end ?? '').trim() ? parseTimestamp(end) : null;
  if (a === null || (String(end ?? '').trim() && (b === null || b <= a))) return null;
  return { start: a, end: b };
}
export function timeLabel(seconds) {
  if (seconds == null) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  const s = String(seconds % 60).padStart(2, '0');
  return h ? h + ':' + String(m).padStart(2, '0') + ':' + s : m + ':' + s;
}
export function embedURL(id, range) {
  if (!idPattern.test(id)) throw new Error('Invalid YouTube ID');
  const url = new URL('https://www.youtube-nocookie.com/embed/' + id);
  url.searchParams.set('playsinline', '1');
  url.searchParams.set('rel', '0');
  url.searchParams.set('autoplay', '0');
  if (range.start > 0) url.searchParams.set('start', String(range.start));
  if (range.end != null) url.searchParams.set('end', String(range.end));
  return url.href;
}
export function youtubeState() {
  const state = (studio().youtube ??= {
    enabled: true,
    selected: videos[0].id,
    custom: [],
    ranges: {},
    entries: {},
  });
  if (!state.courseStarted) {
    state.courseStarted = true;
    state.selected = videos[0].id;
  }
  state.cues ??= {};
  return state;
}
export function allVideos() {
  return [...videos, ...catalog, ...youtubeState().custom.filter((v) => idPattern.test(v.id))];
}
export function selectedVideo() {
  return allVideos().find((v) => v.id === youtubeState().selected) || catalog[0];
}
export function guidedCues(id = selectedVideo().id) {
  const item = transcript(id);
  if (!item?.source) return [];
  // The two VOA prompts cover only the first speaker, within a longer playback interval.
  const rows = item.cues || [[0, 60, item.en, item.id]];
  return rows.map(([from, to, en, translation]) => ({
    from,
    to,
    en,
    translation,
    source: item.source,
    opening: !item.cues,
    start: Math.floor(from),
    end: Math.ceil(to),
  }));
}
export function clipRange() {
  const state = youtubeState(),
    id = selectedVideo().id;
  if (state.ranges[id]) return state.ranges[id];
  const first = guidedCues(id)[0];
  if (first && !state.entries[id + ':0:end']) return { start: first.start, end: first.end };
  return { start: 0, end: null };
}
export function activeCue() {
  const { start, end } = clipRange();
  return guidedCues().find((c) => c.start === start && c.end === end);
}
export function clipKey(id = selectedVideo().id, range = clipRange()) {
  return [id, range.start, range.end ?? 'end'].join(':');
}
export function clipNote() {
  const key = clipKey();
  const saved = youtubeState().entries[key];
  if (saved && !saved.reference && !saved.manual && activeCue()) saved.reference = activeCue().en;
  // Empty views do not allocate permanent records.
  return (
    youtubeState().entries[key] || {
      answer: '',
      reference: activeCue()?.en || '',
      notes: '',
      result: null,
    }
  );
}
export function updateNote(field, value) {
  if (!['answer', 'reference', 'notes'].includes(field)) return false;
  const state = youtubeState(),
    key = clipKey();
  if (!state.entries[key] && Object.keys(state.entries).length >= 300) return false;
  const note = (state.entries[key] ??= clipNote());
  if (field === 'reference') note.manual = true;
  note[field] = String(value).slice(0, field === 'notes' ? 6000 : 2000);
  if (field !== 'notes') note.result = null;
  return true;
}
export function addVideo(raw, name) {
  const id = parseVideoId(raw);
  if (!id) return false;
  const state = youtubeState();
  if (!allVideos().some((v) => v.id === id)) {
    if (state.custom.length >= 100) return false;
    state.custom.push({
      id,
      title:
        String(name || 'Video pribadi · ' + id)
          .trim()
          .slice(0, 110) || 'Video pribadi · ' + id,
      channel: 'YouTube · pilihan lo',
      level: 'Pilihan sendiri',
      task: 'Dengarkan segmen pendek. Tulis apa yang terdengar, lalu cek dengan subtitle atau transkrip yang lo miliki.',
    });
  }
  state.selected = id;
  return true;
}
export function gradeClip() {
  const note = clipNote();
  if (!tokenize(note.answer).length || !tokenize(note.reference).length) return false;
  note.result = assess(note.reference, note.answer, []);
  return true;
}
export function completeClip() {
  const note = clipNote();
  if (note.completed || ![note.answer, note.notes].some((v) => v.trim())) return false;
  gradeClip();
  note.completed = today();
  const video = selectedVideo(),
    range = clipRange();
  mark(
    7,
    note.result?.score ?? null,
    'YouTube · ' +
      video.title +
      ' · ' +
      timeLabel(range.start) +
      (range.end == null ? '' : '–' + timeLabel(range.end)),
  );
  return true;
}

// References are explicitly supplied by the learner, not received from YouTube.
export function importCues(raw) {
  const result = parseCues(raw).filter(([a, b]) => a >= 0 && b <= 43200);
  if (!result.length) return false;
  const cues = youtubeState().cues;
  const id = selectedVideo().id;
  if (!cues[id] && Object.keys(cues).length >= 20) return false;
  cues[id] = result;
  return true;
}
export function selectCue(index) {
  const state = youtubeState(),
    id = selectedVideo().id;
  const cue = state.cues[id]?.[index];
  if (!cue) return false;
  const range = { start: Math.floor(cue[0]), end: Math.ceil(cue[1]) };
  if (!state.entries[clipKey(id, range)] && Object.keys(state.entries).length >= 300) return false;
  const existing = state.entries[clipKey(id, range)];
  if (existing?.reference && existing.reference.trim() !== cue[2].trim()) return false;
  state.ranges[id] = range;
  if (!clipNote().reference) updateNote('reference', cue[2]);
  gradeClip();
  return true;
}
export function resultText(note = clipNote(), details = false) {
  if (!note.reference.trim())
    return 'Belum ada teks acuan. Tempel transkrip atau pilih subtitle yang lo miliki agar dikte bisa dinilai.';
  if (!note.answer.trim()) return 'Acuan siap. Skor akan muncul otomatis saat lo mengetik.';
  if (!note.result) return 'Ketik kata untuk memulai koreksi.';
  if (!details)
    return (
      note.result.score +
      '% · kecocokan kata (live) · ' +
      note.result.miss.length +
      ' terlewat, ' +
      note.result.extra.length +
      ' tambahan. Tekan Periksa untuk melihat kata.'
    );
  return (
    note.result.score +
    '% · kecocokan kata (bukan band IELTS)\nTerlewat: ' +
    (note.result.miss.join(', ') || 'tidak ada') +
    '\nTambahan: ' +
    (note.result.extra.join(', ') || 'tidak ada')
  );
}
