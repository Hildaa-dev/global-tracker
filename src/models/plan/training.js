import { practiceSelection, practiceUI, trainingUI, workspace } from '../core/runtime.js';
import { ROAD_START, roadIndex } from './roadmap.js';
import { mockUrl } from '../practice/diagnostics.js';

const cambridge =
  'https://www.cambridge.es/en/catalogue/exams/practice-material/practice-tests/ielts';

const gt42Idp = 'https://ielts.idp.com/indonesia/prepare/ielts-sample-test/en-gb';

const phase = (i) =>
  i < 8
    ? 'Fondasi · grammar + listening'
    : i < 22
      ? 'Building accuracy · Academic practice'
      : 'Exam technique · timed practice';

function current() {
  const i = roadIndex(workspace.week);
  return i >= 0 ? i : workspace.week < ROAD_START ? 0 : 41;
}

function page(list) {
  const key = practiceUI.practiceSkill + '|' + practiceSelection.practiceLevel;
  if (key !== trainingUI.gt42FilterKey) {
    trainingUI.gt42FilterKey = key;
    practiceUI.pageIndex = 0;
  }
  practiceUI.pageIndex = Math.max(
    0,
    Math.min(practiceUI.pageIndex, Math.max(0, Math.ceil(list.length / 12) - 1)),
  );
  return list.slice(practiceUI.pageIndex * 12, practiceUI.pageIndex * 12 + 12);
}

function trainingTasks(i) {
  const pair = Math.floor(i / 2) + 1,
    g = Math.floor(i / 3) + 1,
    first = i % 2 === 0;
  return [
    [first ? 'Listening · latihan baru' : 'Listening · uji ulang tanpa transkrip', 'v3-l-' + pair],
    [first ? 'Reading · preview / latihan opsional' : 'Reading · latihan utama', 'v3-r-' + pair],
    ['Writing · ' + (first ? 'Task 1' : 'Task 2'), 'v3-w' + (first ? 1 : 2) + '-' + pair],
    [
      i % 3 === 0 ? 'Grammar · clinic baru' : 'Grammar · perbaiki error log lalu retest',
      'v3-g-' + g,
    ],
    ['Speaking · rekam / review', 'v3-s-' + g],
  ];
}

function mock(i) {
  if (i < 8)
    return [
      'Sectional checkpoint · ' +
        [
          'Listening',
          'Grammar + Writing',
          'Reading',
          'Listening',
          'Writing',
          'Reading',
          'Listening',
          'Monthly assessment',
        ][i],
      i % 2 ? 'IDP Indonesia · Academic sample' : 'British Council · Academic practice',
      i % 2 ? gt42Idp : mockUrl,
      'Gunakan satu section yang belum dikerjakan jika tersedia; fokus pada review, bukan jumlah tes.',
    ];
  const num = 10 + Math.floor((i - 8) / 4),
    test = ((i - 8) % 4) + 1;
  return [
    'Full / sectional mock sesuai kesiapan',
    'Cambridge IELTS ' + num + ' Academic · Test ' + test,
    cambridge,
    'Jika edisi atau test tidak tersedia, pilih paket Academic baru dari buku legal yang lo punya atau gunakan IDP / British Council. Jangan ulang skor dari soal hafalan sebagai benchmark baru.',
  ];
}

export { current, gt42Idp, mock, page, phase, trainingTasks };
