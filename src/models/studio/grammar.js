import { mix, matches } from './mixed.js';
import guide from '../../data/studio/guide.json' with { type: 'json' };
export { guide };
import variations from '../../data/studio/contrasts.json' with { type: 'json' };
import { enrich, curriculumExercise } from './curriculum.js';
import { screen, studio, mark } from './state.js';
import { today, shift } from '../shared/date.js';

const subjects = [
  'tutor',
  'student',
  'engineer',
  'designer',
  'lecturer',
  'researcher',
  'manager',
  'librarian',
  'volunteer',
  'editor',
];
const contexts = [
  'in the library',
  'at the local school',
  'on campus',
  'at the training centre',
  'in our department',
  'at this college',
  'in the new lab',
  'at the academy',
  'at the museum',
  'in our team',
];
// Each contrast tests two valid forms in different syntactic contexts.
const originals = [
  ...[
    [
      'pronouns',
      'A1',
      'Object pronouns',
      'Pilih kata ganti sesuai posisinya sebagai subjek atau objek.',
      'They helped us. We thanked them.',
      'The # @ said ~ ___ ~.',
      'us',
      'we',
      'they saw|',
    ],
    [
      'infinitive',
      'A2',
      'Verb + to-infinitive',
      'Gunakan to dan kata kerja dasar sesudah want, decide atau plan.',
      'We hope to visit again.',
      'The # @ ~ ___ in June.',
      'to travel',
      'travel',
      'hopes|can',
    ],
    [
      'object',
      'B1',
      'Verb + object + to-infinitive',
      'Gunakan objek untuk menunjukkan siapa yang diminta melakukan tindakan berikutnya.',
      'We asked her to explain.',
      'The # @ ~ ___ a short talk.',
      'me to give',
      'me give',
      'asked|let',
    ],
  ],
  [
    'agreement',
    'A1',
    'Subject–verb agreement',
    'Dalam simple present, he, she, it dan subjek tunggal memakai verb + s. Pada bentuk dasar, tambahkan -s atau -es dan perhatikan bentuk khusus seperti have menjadi has. Abaikan frasa tambahan saat mencari subjek utama.',
    'The teacher works here. The teachers work here.',
    'The # @ ___ online.',
    'works',
    'work',
  ],
  [
    'past',
    'A2',
    'Simple past',
    'Peristiwa yang selesai pada waktu lampau memakai V2. Setelah did atau did not, gunakan kata kerja dasar.',
    'She taught yesterday. She did not teach today.',
    'The # @ ~ ___ a class yesterday.',
    'taught',
    'teach',
    '|did not',
  ],
  [
    'gerund',
    'B1',
    'Prepositions & gerunds',
    'Setelah preposition seperti at, in, dan for, gunakan noun atau verb-ing. Pada want to, to menandai infinitif.',
    'She is good at explaining ideas. She wants to teach adults.',
    'The # @ ~ ___ a concept.',
    'explaining',
    'explain',
    'is good at|wants to',
  ],
  [
    'perfect',
    'B1',
    'Present perfect',
    'Since menandai awal periode yang masih berjalan. Jika periode sudah berakhir dan waktunya disebutkan, gunakan simple past.',
    'She has worked here since 2020. She worked here in 2019.',
    'The # @ ___ on the project ~.',
    'has worked',
    'worked',
    'since 2020|last year',
  ],
  [
    'count',
    'A2',
    'Countable & uncountable',
    'Gunakan many untuk benda jamak yang bisa dihitung dan much untuk massa atau konsep tak terhitung. Advice dan information tidak mendapat akhiran s.',
    'How many books? How much advice?',
    'How ___ ~ does the # @ need?',
    'many',
    'much',
    'books|information',
  ],
  [
    'trends',
    'B1',
    'Describing change',
    'Gunakan by untuk besaran perubahan dan to untuk nilai akhir. Tulis from X to Y untuk rentang lengkap.',
    'Enrolment rose by 20, from 30 to 50.',
    'The # @ reported that attendance rose ___ ~.',
    'by',
    'to',
    '20 students, from 30 to 50|50 students, up from 30',
  ],
  [
    'clause',
    'B1',
    'Because & because of',
    'Because diikuti klausa yang memuat subjek dan verb. Because of diikuti frasa benda.',
    'We left because it rained. We left because of the rain.',
    'The # @ stayed home ___ ~.',
    'because',
    'because of',
    'the roads were flooded|the flooding',
  ],
  [
    'relative',
    'B2',
    'Relative clauses',
    'Who untuk orang dan which untuk benda. Keterangan tambahan diapit koma. Jangan ulangi subjek di dalam klausa relatif.',
    'My tutor, who lives nearby, teaches online.',
    'The ~ @, ___ arrived yesterday, is ready.',
    'who',
    'which',
    '#|new computer',
  ],
  [
    'passive',
    'B2',
    'Passive voice',
    'Kalau fokusnya penerima tindakan, gunakan be + past participle. Cocok untuk menjelaskan proses di Task 1.',
    'The file was checked by a tutor. The tutor checked the file.',
    'The # @ ___ ~.',
    'was interviewed',
    'interviewed',
    'by the director|the director',
  ],
  [
    'contrast',
    'B2',
    'Concession',
    'Although diikuti klausa dan despite diikuti noun atau gerund. Jangan gabungkan although dengan but pada satu hubungan kontras.',
    'Although it rained, we went out. Despite the rain, we went out.',
    'The # @ arrived on time ___ ~.',
    'although',
    'despite',
    'the bus was late|the late bus',
  ],
  [
    'condition',
    'B2',
    'Conditionals',
    'Untuk kemungkinan nyata, pasangkan if + present dengan will. Untuk situasi hipotetis, gunakan if + past dengan would.',
    'If I had more time, I would practise daily.',
    'The # @ ~ if the course ___ free.',
    'is',
    'were',
    'will enrol|would enrol',
  ],
  [
    'report',
    'C1',
    'Reporting & hedging',
    'Pakai may + bentuk dasar untuk kemungkinan. Gunakan bentuk yang sesuai subjek jika melaporkan temuan tegas. Pilih sesuai kekuatan bukti.',
    'The research may suggest a link. The study suggests a link.',
    'According to the # @, the survey ~ ___ a link.',
    'suggest',
    'suggests',
    'may|clearly',
  ],
  [
    'inversion',
    'C1',
    'Negative inversion',
    'Sesudah rarely di awal kalimat formal, letakkan auxiliary sebelum subjek. Dalam kalimat biasa, rarely mendahului verb utama.',
    'Rarely does she travel. She rarely travels.',
    '~ ___ abroad.',
    'travel',
    'travels',
    'Rarely does the # @|The # @ rarely',
  ],
  [
    'mixed',
    'C2',
    'Mixed conditionals',
    'Pisahkan waktu sebab dari waktu akibat. If + past perfect dapat diikuti would + bentuk dasar untuk akibat sekarang atau would have + V3 untuk akibat lampau.',
    'If I had trained, I would be ready now.',
    'If the # @ had trained earlier, she would ___ ~.',
    'be',
    'have been',
    'ready now|ready for last year’s event',
  ],
].map(([id, level, name, rule, example, template, a, b, pair]) => ({
  id,
  level,
  name,
  rule,
  example,
  template,
  a,
  b,
  pair,
}));
export const lessons = enrich(originals);
export const levels = ['Easy', 'Medium', 'Hard', 'Campuran'];
export function activeLesson() {
  return lessons.find((l) => l.id === screen.grammar) || lessons[0];
}
export function progress(id) {
  const p = (studio().lessons[id] ??= {
    stage: 0,
    round: 0,
    answers: [],
    history: [],
    own: '',
    size: 15,
  });
  if (!p.size) {
    if (p.answers.length) {
      p.v11Answers = p.answers;
      p.answers = [];
      p.round++;
    }
    p.size = 15;
  }
  return p;
}
export function exercise(lesson, index, stage = 0, round = 0) {
  if (stage === 3)
    return mix(exercise(lesson, index, 0, round), index, 2 * (lessons.indexOf(lesson) + round));
  if (lesson.questions) return curriculumExercise(lesson, index, stage, round);
  const variant = (index + stage * 2 + round) % 5;
  if (variant) {
    const [template, a, b, pair] = variations[lesson.id][variant - 1];
    lesson = { ...lesson, template, a, b, pair };
  }
  const cycle = (index + round * 3) % 20;
  const indexA = cycle % 10;
  const alt = cycle >= 10 !== (indexA % 3 === 0);
  const objects = [
    'new computer',
    'printer',
    'tablet',
    'new keyboard',
    'projector',
    'camera',
    'screen',
    'bookcase',
    'whiteboard',
    'laptop',
  ];
  const context = contexts[(indexA * 3 + stage + round) % 10];
  const subject = subjects[indexA] + (!lesson.pair && alt ? 's' : '');
  if (lesson.id === 'pronouns') {
    lesson.template = alt
      ? 'The # @ said ___ arrived early.'
      : 'The # @ thanked ___ for the report.';
  }
  let sentence = lesson.template
    .replace('~', lesson.pair?.split('|')[Number(alt)] ?? '')
    .replace('new computer', objects[indexA])
    .replace('#', subject)
    .replace('@', stage === 0 ? '' : context)
    .replace(/ +/g, ' ');
  if (stage === 2) sentence = sentence.replace('___', '[ ' + (alt ? lesson.a : lesson.b) + ' ]');
  const answers = [lesson.a, lesson.b];
  return {
    sentence,
    key: answers[Number(alt)],
    choices: (indexA + round) % 2 ? answers : answers.reverse(),
  };
}
export function submitGrammar(lesson, value) {
  const p = progress(lesson.id),
    q = exercise(lesson, p.answers.length, p.stage, p.round);
  if (!value.trim() || p.answers.length >= 15) return;
  const correct = matches(q, value);
  p.answers.push({ ...q, correct, value });
  if (p.answers.length % 5 === 0)
    mark(
      10,
      (p.answers.filter((a) => a.correct).length * 100) / p.answers.length,
      lesson.name + ' · ' + p.answers.length + ' soal',
    );
  if (p.answers.length === 15) {
    const score = Math.round((p.answers.filter((a) => a.correct).length * 100) / 15);
    p.history.unshift({ day: today(), score, stage: p.stage });
    p.history.length = Math.min(p.history.length, 30);
    p.due = shift(today(), score >= 85 ? 7 : 1);
  }
}
export function passed(p) {
  return (
    p.history.length >= 2 &&
    p.history.filter((h) => h.stage !== 3).length >= 2 &&
    p.history
      .filter((h) => h.stage !== 3)
      .slice(0, 2)
      .every((h) => h.score >= 85) &&
    p.checked &&
    p.own.trim().split(/\s+/).length >= 4
  );
}
export function restartLesson(level) {
  const p = progress(activeLesson().id);
  p.stage = level;
  p.answers = [];
  p.round++;
  p.ai = '';
}
