import { fillBlank, normalizeAnswer } from './curriculum.js';
const rewrites = [
  [
    'The team reviewed the proposal.',
    'The proposal ___ by the team.',
    'was reviewed',
    'Past simple pasif menggunakan was dan past participle untuk subjek tunggal ini.',
  ],
  [
    'The lab closed because the power failed.',
    'The lab closed because of the power ___.',
    'failure',
    'Sesudah because of, pakai frasa nomina.',
  ],
  [
    'The train was late, but we arrived on time.',
    'Despite the ___, we arrived on time. (delay)',
    'delay',
    'Despite langsung diikuti frasa nomina.',
  ],
  [
    'Sales rose from 20 to 35 units.',
    'Sales increased ___ units. (gunakan angka)',
    'by 15',
    'By menunjukkan besar perubahan, bukan nilai akhir.',
  ],
  [
    'I started teaching in 2020 and still teach today.',
    'I have taught ___ 2020.',
    'since',
    'Since menunjukkan titik awal.',
  ],
  [
    'They postponed the interview.',
    'The interview ___ by them.',
    'was postponed',
    'Past simple pasif berbentuk was/were + past participle.',
  ],
  [
    'The room is too small for ten people.',
    'The room is not ___ for ten people. (large)',
    'large enough',
    'Taruh enough setelah adjective.',
  ],
  [
    'We finished the survey and then published the results.',
    'We published the results after ___ the survey. (finish, satu kata)',
    'finishing',
    'Jika subjek sama, after bisa diikuti bentuk -ing.',
  ],
  [
    'We did not book early, so we missed the discount.',
    'If we had booked early, we ___ the discount. (would, miss)',
    'would not have missed',
    'Gunakan would not have + past participle.',
  ],
  [
    'She rarely misses a deadline.',
    'Rarely ___ a deadline.',
    'does she miss',
    'Rarely di awal memicu inversi auxiliary dan subjek.',
  ],
  [
    'The course was expensive, yet it attracted many students.',
    'Although ___, it attracted many students.',
    'the course was expensive',
    'Although diikuti klausa lengkap.',
  ],
  [
    'I regret missing the seminar.',
    'I wish I ___ the seminar. (miss)',
    'had not missed',
    'Penyesalan tentang masa lalu memakai past perfect negatif.',
  ],
  [
    'The sample was small, so the results may be unreliable.',
    'The results may be unreliable because ___.',
    'the sample was small',
    'Pertahankan klausa alasan dari kalimat asli.',
  ],
  [
    'People believe that the method works.',
    'The method is believed ___.',
    'to work',
    'Pola pelaporan pasif menggunakan to-infinitive di sini.',
  ],
  [
    'We only noticed the error after checking the figures.',
    'Only after checking the figures ___ the error.',
    'did we notice',
    'Only after di awal mengharuskan inversi pada klausa utama.',
  ],
];
export function mix(q, index, offset) {
  const full = fillBlank(q.sentence, q.key).trim();
  const wrong = q.choices.find((x) => x !== q.key);
  switch (index % 5) {
    case 0:
      return { ...q, kind: 'Pilih bentuk', select: true };
    case 1:
      return { ...q, kind: 'Isian', cue: 'Isi bagian kosong tanpa pilihan jawaban.' };
    case 2:
      return {
        ...q,
        kind: 'Koreksi',
        sentence: q.sentence.replace('___', '[ ' + wrong + ' ]'),
        cue: 'Ganti hanya bagian dalam kurung siku.',
      };
    case 3: {
      const words = full.split(/\s+/);
      const split = Math.ceil(words.length / 2);
      return {
        ...q,
        kind: 'Susun kalimat',
        sentence: words.slice(split).reverse().concat(words.slice(0, split)).join(' / '),
        key: full,
        choices: [full],
        whole: true,
        cue: 'Susun semua kata. Awali dengan “' + words[0] + '”.',
      };
    }
    default: {
      if (index === 9)
        return {
          ...q,
          kind: 'Sunting kalimat',
          sentence: fillBlank(q.sentence, wrong),
          whole: true,
          choices: [full],
          key: full,
          cue: 'Tulis ulang seluruh kalimat dengan memperbaiki “' + wrong + '”.',
        };
      const [source, sentence, key, explain] =
        rewrites[(offset + (index === 14 ? 1 : 0)) % rewrites.length];
      return {
        kind: 'Ubah bentuk',
        source,
        sentence,
        key,
        explain,
        choices: [key],
        cue: 'Pertahankan makna dan kosakata asli. Lengkapi kalimat kedua.',
      };
    }
  }
}
export function matches(q, value) {
  const clean = (x) =>
    normalizeAnswer(x)
      .replace(/[.!?]+$/, '')
      .replace(/\s+([,;])/g, '$1')
      .replace(/\bwouldn't\b/g, 'would not')
      .replace(/\bhadn't\b/g, 'had not');
  return clean(q.key) === clean(value);
}
