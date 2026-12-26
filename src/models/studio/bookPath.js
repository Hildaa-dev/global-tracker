import { studio } from './state.js';
export const books = [
  ['Mindset for IELTS · Foundation', 'https://shop.cambridge.org/english/product/2700233491'],
  ['Complete IELTS · Bands 4–5', 'https://shop.cambridge.org/english/product/2700016456'],
  [
    'Improve Your Skills: Writing for IELTS · Macmillan',
    'https://www.macmillan.uz/en/product/improve-your-skills-writing-for-ielts-4-6',
  ],
  ['Writing for IELTS · Collins', 'https://collins.co.uk/products/9780008367534'],
  [
    'The Official Cambridge Guide to IELTS',
    'https://shop.cambridge.org/english/product/2700253333',
  ],
];
export const path = [
  [
    0,
    'Satu kalimat utuh',
    'Cari contoh present simple. Tandai subjek dan kata kerja.',
    'Tulis tiga hal yang lo lakukan saat mengajar. Mulai dari I + verb + object.',
    'I explain loops. I share my screen. I check each answer.',
    'Ada subjek dan kata kerja di setiap kalimat?',
    6,
  ],
  [
    0,
    'Tambah satu detail',
    'Cari keterangan waktu dan tempat.',
    'Ambil satu kalimat tadi. Tambahkan kapan, lalu tambahkan alasan dengan because.',
    'I check each answer after class because some students need extra help.',
    'Apakah bagian setelah because punya subjek dan kata kerja?',
    6,
  ],
  [
    1,
    'Beri alasan dan contoh',
    'Cari bagian Writing tentang opini. Perhatikan bagaimana penulis mendukung satu ide.',
    'Apakah kelas kecil lebih efektif? Tulis pendapat, alasan dan contoh dari pengalaman lo.',
    'Small classes help beginners. Teachers can check each student’s work. For example, I can spot a missing bracket before a student gives up.',
    'Contohnya membuktikan alasan yang lo tulis?',
    15,
  ],
  [
    1,
    'Bandingkan dua angka',
    'Cari latihan perbandingan dalam Academic Task 1.',
    'Pada 2025, 60% siswa kelas A dan 35% siswa kelas B menyelesaikan proyek. Tulis dua kalimat perbandingan.',
    'In 2025, 60% of students in class A completed the project, compared with 35% in class B. The gap was 25 percentage points.',
    'Sudah pakai past tense dan membedakan persen dari poin persentase?',
    12,
  ],
  [
    2,
    'Task 1 · Pilih tren utama',
    'Cari contoh grafik perubahan dari waktu ke waktu. Pisahkan gambaran umum dari angka pendukung.',
    'Jumlah peserta online naik dari 40 ke 90, sedangkan tatap muka turun dari 70 ke 50 pada 2021–2025. Tulis overview dan satu kalimat data.',
    'Overall, online enrolment rose and overtook classroom enrolment. Between 2021 and 2025, the number of online learners grew from 40 to 90.',
    'Apakah overview menangkap perubahan posisi kedua kelompok?',
    14,
  ],
  [
    3,
    'Task 2 · Kembangkan argumen',
    'Cari contoh body paragraph. Tandai ide utama, penjelasan dan bukti.',
    'Should schools teach programming? Tulis satu paragraf. Jelaskan bagaimana keterampilan itu membantu siswa di luar kelas.',
    'Programming teaches students to break complex tasks into smaller steps. When planning a school event, for instance, they can divide the work into scheduling, budgeting and promotion.',
    'Apakah setiap kalimat mendukung satu klaim yang jelas?',
    30,
  ],
  [
    4,
    'Simulasi Academic Task 1',
    'Pilih satu grafik baru dari latihan Academic Writing di buku. Catat nomor halaman.',
    'Tulis laporan minimal 150 kata dalam 20 menit. Sisakan dua menit untuk memeriksa satuan dan angka.',
    'Rencana tulisan → pengantar, overview, dua kelompok detail yang bisa dibandingkan.',
    'Sudah memilih fitur utama, membandingkan data dan menghindari opini?',
    150,
  ],
  [
    4,
    'Simulasi Task 2',
    'Pilih satu soal esai yang belum dikerjakan. Garisbawahi semua bagian instruksi.',
    'Tulis minimal 250 kata dalam 40 menit. Setelahnya bandingkan dengan contoh buku dan revisi paragraf terlemah.',
    'Rencana tulisan → posisi, alasan pertama dan contoh, alasan kedua dan contoh, simpulan.',
    'Sudah menjawab seluruh pertanyaan dan menjaga posisi tetap konsisten?',
    250,
  ],
];
export function notebook() {
  return (studio().bookPath ??= { index: 0, entries: {} });
}
export function entry() {
  const n = notebook();
  return (n.entries[n.index] ??= { draft: '', page: '', done: false });
}
export const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;
