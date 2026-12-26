import tracks from '../../data/studio/cam.json' with { type: 'json' };
import { studio, mark } from './state.js';
import { compareTranscript, tokenize } from '../listening/compare.js';

export { tracks };
export const books = [10, 11, 12, 13, 16, 17, 18, 19];
export const local = { files: new Map(), active: '', buffer: null, book: 10 };
export const cam = () => (studio().cam ??= { speed: 1, records: {} });
export const record = (key = local.active) => (cam().records[key] ??= { index: 0, drafts: {} });
export const draft = () => (record().drafts[record().index] ??= { text: '', ref: '' });
export const range = () => tracks[local.active].cuts[record().index];
export const completed = (key) =>
  Object.values(cam().records[key]?.drafts || {}).filter((d) => d.done).length;
export function result(d) {
  if (!tokenize(d.ref).length) return null;
  const { hits, n, extra, miss } = compareTranscript(d.ref, d.text);
  return {
    score: Math.round((hits * 100) / (n + extra.length)),
    extra,
    miss: miss.map((i) => tokenize(d.ref)[i]),
    ok: !extra.length && !miss.length,
  };
}
export function assessCam() {
  const d = draft(),
    r = result(d);
  if (!r) return;
  d.checked = true;
  if (r.ok && !d.done) {
    d.done = true;
    mark(7, r.score, local.active + ' #' + (record().index + 1));
  }
}
// These release ZIPs use uncompressed entries. Read only the indexed byte ranges,
// and verify each MP3 before using it. Never extract user-supplied paths.
export async function importAudio(file) {
  const book = books.find(
    (b) => file.name.startsWith('IELTS-' + b + '-Listening') && /\.zip$/i.test(file.name),
  );
  const names = book
    ? Object.keys(tracks).filter((k) => k.startsWith('Cam' + book + '-'))
    : Object.hasOwn(tracks, file.name)
      ? [file.name]
      : [];
  if (!names.length)
    throw Error('Pilih ZIP dari paket ini atau MP3 dengan nama asli dari dalam ZIP.');
  const list = [];
  for (const name of names) {
    const { offset, size, sha } = tracks[name];
    const blob = book ? file.slice(offset, offset + size, 'audio/mpeg') : file;
    if (blob.size !== size)
      throw Error('Ukuran tidak cocok. Gunakan ZIP asli atau hasil ekstraknya.');
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    if (Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('') !== sha)
      throw Error('Isi berbeda. Pilih MP3 hasil ekstrak tanpa mengubah namanya.');
    list.push([name, blob]);
  }
  for (const [k, b] of list) local.files.set(k, b);
  local.book = book || Number(file.name.slice(3, 5));
}
// Mono 16 kHz PCM for playback and optional per-clip transcription.
export function wave(buffer, [a, b]) {
  const samples = buffer.getChannelData(0).subarray(Math.floor(a * 16000), Math.ceil(b * 16000));
  const n = samples.length * 2,
    data = new DataView(new ArrayBuffer(44 + n));
  function tag(at, text) {
    for (let i = 0; i < text.length; i++) data.setUint8(at + i, text.charCodeAt(i));
  }
  tag(0, 'RIFF');
  data.setUint32(4, n + 36, true);
  tag(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, 16000, true);
  data.setUint32(28, 32000, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tag(36, 'data');
  data.setUint32(40, n, true);
  samples.forEach((v, i) => data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return new Blob([data.buffer], { type: 'audio/wav' });
}
