import { checkSentence } from '../writing/feedback.js';
import { screen, studio } from './state.js';
import { today, shift } from '../shared/date.js';
import { BANK } from '../practice/bank.js';
export const tasks = BANK.filter((x) => x.skill === 'Writing');
export const topics = [
  [
    'Akses pendidikan',
    'Task 2 · pendidikan',
    [
      [
        'Banyak sekolah di desa kekurangan guru.',
        'Many rural schools lack teachers.',
        'Many schools in rural areas have too few teachers.',
        'agreement',
      ],
      [
        'Kelas daring bisa membantu mengatasi masalah ini.',
        'Online classes can help address this problem.',
        'Online lessons can help tackle this issue.',
        'report',
      ],
      [
        'Namun, beberapa keluarga tidak memiliki internet yang stabil.',
        'However, some families lack reliable internet access.',
        'However, some households do not have a stable internet connection.',
        'count',
      ],
      [
        'Akibatnya, siswa sering melewatkan pelajaran.',
        'As a result, students often miss lessons.',
        'Consequently, pupils frequently miss classes.',
        'agreement',
      ],
      [
        'Sekolah dapat membantu dengan meminjamkan perangkat.',
        'Schools can help by lending devices.',
        'Schools can assist by lending equipment.',
        'gerund',
      ],
      [
        'Dukungan ini paling efektif jika koneksi internet terjangkau.',
        'This support works best if internet access is affordable.',
        'Such support is most effective when internet access is affordable.',
        'condition',
      ],
    ],
  ],
  [
    'Penggunaan perpustakaan',
    'Task 1 · data simulasi',
    [
      [
        'Grafik menunjukkan jumlah kunjungan ke dua perpustakaan.',
        'The chart shows the number of visits to two libraries.',
        'The graph illustrates how many visits were made to two libraries.',
        'agreement',
      ],
      [
        'Secara keseluruhan, kunjungan meningkat di kedua lokasi.',
        'Overall, visits increased at both sites.',
        'Overall, both libraries recorded an increase in visits.',
        'past',
      ],
      [
        'Di lokasi A, jumlahnya naik dari 100 menjadi 150.',
        'At site A, the figure rose from 100 to 150.',
        'The number at site A increased from 100 to 150.',
        'trends',
      ],
      [
        'Ini merupakan peningkatan sebesar 50 persen.',
        'This represented an increase of 50 percent.',
        'This was a rise of 50 per cent.',
        'trends',
      ],
      [
        'Sebaliknya, lokasi B hanya mencatat kenaikan kecil.',
        'By contrast, site B recorded only a small increase.',
        'In contrast, site B saw only a slight rise.',
        'past',
      ],
      [
        'Kunjungan di sana naik dari 80 menjadi 90.',
        'Visits there rose from 80 to 90.',
        'The number of visits there increased from 80 to 90.',
        'trends',
      ],
    ],
  ],
  [
    'Kerja jarak jauh',
    'Task 2 · dunia kerja',
    [
      [
        'Bekerja dari rumah dapat menghemat waktu.',
        'Working from home can save time.',
        'Remote work can save time.',
        'gerund',
      ],
      [
        'Karyawan tidak perlu pergi ke kantor setiap hari.',
        'Employees do not need to commute every day.',
        'Workers need not travel to the office each day.',
        'agreement',
      ],
      [
        'Mereka bisa memanfaatkan waktu tersebut untuk berolahraga.',
        'They can use that time to exercise.',
        'They can spend that time exercising.',
        'gerund',
      ],
      [
        'Meski begitu, sebagian orang merasa kesepian.',
        'Even so, some people feel lonely.',
        'Nevertheless, some people feel isolated.',
        'contrast',
      ],
      [
        'Hal ini dapat terjadi karena mereka jarang bertemu rekan kerja.',
        'This can happen because they rarely meet their colleagues.',
        'This may occur because they seldom see their coworkers.',
        'clause',
      ],
      [
        'Pertemuan rutin dapat mengurangi risiko tersebut.',
        'Regular meetings can reduce this risk.',
        'Regular meetings may lower that risk.',
        'report',
      ],
    ],
  ],
  [
    'Mengajar pemrograman',
    'Task 2 · pengalaman',
    [
      [
        'Tahun lalu, saya mengajar Python kepada sepuluh siswa.',
        'Last year, I taught Python to ten students.',
        'I taught ten students Python last year.',
        'past',
      ],
      [
        'Awalnya, mereka kesulitan memahami perulangan.',
        'Initially, they struggled to understand loops.',
        'At first, they had difficulty understanding loops.',
        'gerund',
      ],
      [
        'Saya kemudian menggunakan permainan sederhana.',
        'I then used a simple game.',
        'Then I used a simple game.',
        'past',
      ],
      [
        'Mereka menulis kode yang menggerakkan karakter.',
        'They wrote code that moved a character.',
        'They wrote code which moved a character.',
        'relative',
      ],
      [
        'Setelah itu, mereka dapat menjelaskan cara kerja perulangan.',
        'Afterwards, they could explain how loops worked.',
        'After that, they were able to explain how loops worked.',
        'past',
      ],
      [
        'Pengalaman ini menunjukkan pentingnya latihan langsung.',
        'This experience illustrates the importance of practical exercises.',
        'This experience highlights the value of hands-on practice.',
        'agreement',
      ],
    ],
  ],
];
export const notes = (text) => checkSentence({ lines: [text], cue: 0, term: '' }, 0);
export function writing() {
  return (studio().writing[screen.write] ??= {
    lines: Array(6).fill(''),
    checked: {},
    versions: [],
    paragraph: '',
    ai: '',
  });
}
export const source = () => topics[screen.write][2];
export function checkLine(text, index) {
  const line = source()[index],
    normalize = (t) =>
      t
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
  const known = [line[1], line[2]].some((t) => normalize(t) === normalize(text));
  return { known, advice: notes(text), text };
}
export function saveRevision(w) {
  w.versions.unshift({ date: today(), body: w.paragraph });
  w.versions.length = Math.min(10, w.versions.length);
  w.due = shift(today(), 7);
}
export const dueTexts = () =>
  Object.entries(studio().writing).filter(([, w]) => w.due && w.due <= today());
