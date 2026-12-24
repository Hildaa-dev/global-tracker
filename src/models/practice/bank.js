import { loadQuestionBank } from './load.js';

const BANK = loadQuestionBank();

const setVersions = new Map();

// Keep legacy IDs intact so old sessions still resolve to their original questions.
function addTwentyQuestionSets() {
  const pool = BANK.filter((s) => Array.isArray(s.questions) && s.questions.length > 0).slice();
  for (const seed of pool) {
    const same = pool.filter((s) => s.skill === seed.skill && s.level === seed.level),
      at = same.indexOf(seed);
    const rotated = [];
    for (let j = 1; j < same.length; j++) rotated.push(same[(at + j) % same.length]);
    const chosen = [],
      seen = new Set();
    let count = 0;
    for (const src of [seed, ...rotated]) {
      const available = src.questions.filter((q) => {
        const k = src.skill === 'Grammar' ? q.prompt.toLowerCase().trim() : src.id + '|' + q.prompt;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      const qs = available.slice(0, 20 - count);
      if (qs.length) {
        chosen.push({
          src,
          qs,
        });
        count += qs.length;
      }
      if (count === 20) break;
    }
    if (count !== 20) throw Error('Not enough same-level items for ' + seed.id);
    const pack = {
      id: 'v4-20-' + seed.id,
      skill: seed.skill,
      level: seed.level,
      title: seed.title + ' · 20 soal',
      minutes: seed.skill === 'Reading' ? 30 : 25,
      description:
        '20 soal · ' +
        seed.level +
        ' · latihan original ' +
        (seed.skill === 'Grammar'
          ? 'campuran topik satu tingkat'
          : seed.skill === 'Reading'
            ? 'beberapa bacaan'
            : 'beberapa rekaman TTS'),
      questions: [],
      legacySource: seed.id,
    };
    if (seed.skill === 'Reading') {
      pack.passage = [];
      chosen.forEach(({ src, qs }, i) => {
        const prefix = 'Bacaan ' + (i + 1);
        pack.passage.push([prefix, src.title]);
        for (const [label, p] of src.passage || []) pack.passage.push([prefix + ' · ' + label, p]);
        for (const q of qs)
          pack.questions.push({
            ...q,
            prompt: prefix + ' — ' + q.prompt,
          });
      });
    } else if (seed.skill === 'Listening') {
      pack.recordings = [];
      let start = 1;
      chosen.forEach(({ src, qs }, i) => {
        const prefix = 'Recording ' + (i + 1);
        pack.recordings.push({
          title: src.title,
          start,
          end: start + qs.length - 1,
          audio: src.audio,
        });
        start += qs.length;
        for (const q of qs)
          pack.questions.push({
            ...q,
            prompt: prefix + ' — ' + q.prompt,
          });
      });
      pack.audio = pack.recordings
        .map((x, i) => 'Recording ' + (i + 1) + '. ' + x.audio)
        .join('\n\n');
    } else
      for (const { qs } of chosen)
        for (const q of qs)
          pack.questions.push({
            ...q,
          });
    setVersions.set(seed.id, pack.id);
    BANK.push(pack);
  }
}

addTwentyQuestionSets();

const isLegacy = (s) => setVersions.has(s.id);

const isVisibleSet = (s) => !isLegacy(s);

const resolveSetId = (id) => setVersions.get(id) || id;

export { BANK, isLegacy, isVisibleSet, resolveSetId, setVersions };
