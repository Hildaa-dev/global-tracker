// Original practice. The institution, experiment and figures are fictional.
const items = [
  [
    'The idea for the trial came from the facilities department.',
    'False',
    'A · Permintaan datang dari mahasiswa. Tim fasilitas hanya memilih ruangan.',
  ],
  [
    'Students were allowed to choose their own room during the trial.',
    'False',
    'B · Allocated by lottery berarti penempatan diundi.',
  ],
  [
    'Students in the two rooms were given identical tasks.',
    'True',
    'B · The same set of problems berarti tugasnya sama.',
  ],
  [
    'Most of the volunteers were studying engineering.',
    'Not Given',
    'B · Tahun studi disebutkan, tetapi bidang studi dan proporsinya tidak tersedia.',
  ],
  [
    'The room chosen for the trial had previously been used for ___.',
    'storage',
    'A · Previously mengarah pada former use. Kata yang mengikuti for adalah storage.',
  ],
  [
    'The rooms were allocated by means of a ___.',
    'lottery',
    'B · By means of berarti melalui. Undian menentukan penempatan awal.',
  ],
  [
    'A sensor near the door recorded changes in ___.',
    'temperature',
    'C · Sensor dekat pintu mengukur suhu. Alat untuk suara ada di tengah ruangan.',
  ],
  [
    'The researchers used coloured ___ to block the view of the corridor.',
    'screens',
    'C · Gunakan bentuk jamak setelah coloured, sesuai teks.',
  ],
  [
    'Which paragraph mentions an unexpected cost of a design change?',
    'D',
    'D · Harga pembatas sudah dianggarkan. Biaya ekstra justru muncul karena pencahayaan.',
  ],
  [
    'Which paragraph mentions an alternative explanation for an improvement in scores?',
    'D',
    'D · Familiarity with the task bisa menjelaskan kenaikan di dua ruangan.',
  ],
  [
    'Which paragraph explains why the experiment was not extended to the evening?',
    'E',
    'E · Batas jam kerja pengawas membuat sesi malam belum bisa diadakan.',
  ],
  [
    'What was the main purpose of swapping the groups?',
    'B',
    'B · Pertukaran mengurangi pengaruh perbedaan kemampuan individu. A dan C tidak dinyatakan.',
    [
      'A · To increase the number of students',
      'B · To limit the effect of differences between students',
      'C · To test a new set of problems',
    ],
  ],
  [
    'What does the writer suggest the university should do next?',
    'C',
    'E · Penulis menyarankan uji lebih luas sebelum renovasi permanen, bukan mengganti semua ruangan.',
    [
      'A · Replace the partitions immediately',
      'B · Restrict access to first-year students',
      'C · Collect evidence under a wider range of conditions',
    ],
  ],
];
export const sample = {
  id: 'studio12-study',
  title: 'Study rooms and the cost of quiet',
  level: 'V12 · Medium',
  passage: [
    [
      'A',
      'When students at Northbank College asked for somewhere less distracting to work, the facilities department considered converting a disused lecture theatre. The students had proposed a smaller experiment, however, and the department eventually selected two adjoining rooms, one of which had previously been used for storage. Both looked out onto the same internal corridor. The idea was to establish whether a relatively modest alteration could be justified before committing money to a permanent redesign.',
    ],
    [
      'B',
      'The 64 volunteers, all in their first year, were allocated to the rooms by lottery. On the first morning, both groups worked through the same set of problems. After a week, each group moved to the other room. If one group simply happened to contain more experienced problem solvers, the researchers reasoned, an apparent advantage for a particular room should disappear when the groups changed places. No one was told which room the designers expected to perform better.',
    ],
    [
      'C',
      'A sensor beside each door recorded temperature every five minutes, while a microphone in the centre measured sound levels without storing conversations. In one room, coloured screens prevented students from seeing people passing in the corridor. Although the screens were sold as acoustic panels, differences in sound levels between the two rooms proved negligible. Fewer students in the screened room reported losing their place while reading, a finding that pointed towards a visual rather than an acoustic effect.',
    ],
    [
      'D',
      'Scores rose on the second morning in both rooms. This was initially greeted as evidence that a change of surroundings helped, but familiarity with the task could equally well account for the improvement. The screens also cut the amount of daylight reaching the desks. The budget included the purchase of the panels, but nobody had anticipated the additional expense of installing lamps.',
    ],
    [
      'E',
      'The team had hoped to run evening sessions, when the corridor was usually crowded. The supervisors’ contracts covered daytime work only, so the plan was postponed. It would be premature to recommend a college-wide refurbishment on these results. A trial involving several buildings, different times of day and students at different stages of their studies would be more informative.',
    ],
  ],
  questions: items.map(([prompt, answer, explain, choices], i) => ({
    prompt: choices ? prompt + ' ' + choices.join(' / ') : prompt,
    answer: [answer],
    explain,
    topic:
      i < 4
        ? 'True / False / Not Given'
        : i < 8
          ? 'ONE WORD ONLY from the passage'
          : i < 11
            ? 'Matching information · Letters may repeat'
            : 'Choose one letter',
    options:
      i < 4
        ? ['True', 'False', 'Not Given']
        : i < 8
          ? null
          : i < 11
            ? ['A', 'B', 'C', 'D', 'E']
            : ['A', 'B', 'C'],
  })),
};
