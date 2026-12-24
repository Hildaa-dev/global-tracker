import { esc } from './common.js';
const guides = {
  0: [
    'Vocabulary · recall aktif',
    [
      'Pilih lima frasa. Tutup terjemahan dan ucapkan satu kalimat tentang pengalaman sendiri. Ulangi besok tanpa kartu.',
      'Speaking · a steep learning curve cocok untuk menceritakan pekerjaan baru. Writing · pilih bahasa yang spesifik, misalnya access to vocational training.',
    ],
    [
      ['f--9qW3NnQo', 'Kolokasi untuk Task 2'],
      ['yD_B1JO9aoc', 'Kosakata menurut topik'],
    ],
  ],
  6: [
    'Reading · 3 bacaan dalam 60 menit',
    [
      'Untuk simulasi penuh 40 soal, coba 17, 19 dan 24 menit. Tidak ada waktu transfer tambahan. Skim ide utama lalu scan nama, angka dan sinonim. Isi semua jawaban.',
      'True / False / Not Given menguji fakta. Yes / No / Not Given menguji pendapat penulis. Salah berarti ada bukti sebaliknya. Tidak ada bukti berarti Not Given.',
      'Matching headings mencari inti paragraf, matching information mencari detail. Untuk tabel, ringkasan, diagram dan jawaban singkat, cek jenis kata, batas kata dan ejaan.',
      'Perkiraan Academic dari 40 soal · 23–26 ≈ 6 · 27–29 ≈ 6.5 · 30–32 ≈ 7 · 33–34 ≈ 7.5 · 35–36 ≈ 8 · 37–38 ≈ 8.5 · 39–40 ≈ 9. Batas dapat berubah antarversi. Jangan konversi mini-set.',
    ],
    [
      ['JkWwZt8UwA4', 'Strategi dan latihan T/F/NG'],
      ['Cw7G8-QaWCQ', 'Fakta dan opini penulis'],
    ],
  ],
  7: [
    'Listening · 4 bagian, 40 soal',
    [
      'Sekitar 30 menit. Bagian 1 percakapan sehari-hari, 2 monolog umum, 3 diskusi pendidikan, 4 kuliah akademik. Audio tes diputar sekali. Ketik sambil menyimak. Tes komputer tidak memberi tambahan 10 menit transfer.',
      'Sebelum mulai, tandai kata kunci dan prediksi angka, nama atau tempat. Untuk peta, tentukan titik awal dan arah. Untuk pilihan ganda, perhatikan apakah diminta satu atau dua jawaban.',
      'Pada form, catatan, kalimat dan tabel, cek batas kata. Catat revisi setelah actually atau instead. Kalau kehilangan satu jawaban, lanjut ke nomor berikutnya lalu cek ejaan.',
      'Coba video Campus dengan mode Exam. Catat jam terbaru, benda yang dibawa dan lokasi bertemu. Cek pembahasan setelah mendengar semua segmen.',
    ],
    [
      ['v3axTdVoYkY', 'Practice test dengan jawaban'],
      ['l1LKp-q9k50', 'Map labelling'],
    ],
  ],
  8: [
    'Speaking · 11–14 menit',
    [
      'Part 1 · 4–5 menit. Jawab pertanyaan personal, tambah alasan atau contoh singkat. Coba “What makes a lesson memorable?”',
      'Part 2 · siapkan catatan 1 menit lalu bicara 1–2 menit. Describe a time you explained something difficult. Say who needed help, what you tried, how they reacted and why it mattered.',
      'Part 3 · 4–5 menit untuk diskusi. Should schools reward students who teach their peers? Jelaskan pendapat, contoh dan kemungkinan pengecualian.',
      'Nilai diri dengan empat aspek berbobot sama. Periksa kelancaran dan alur, kosakata, variasi serta ketepatan grammar, lalu dengarkan ulang pelafalan. Pakai pengalaman nyata yang gampang dikembangkan. Hindari memaksakan idiom atau menghafal skrip.',
    ],
    [
      ['Iyj8Fv5U3v4', 'Pertanyaan Part 2'],
      ['f5t8EQrg5dI', 'Memulai long turn'],
    ],
  ],
  9: [
    'Writing · Task 1 dan Task 2',
    [
      'Task 1 · sekitar 20 menit, minimal 150 kata. Parafrasakan apa yang diukur, periode dan satuan. Tulis overview pola terbesar. Kelompokkan bukti angka yang sebanding dalam dua paragraf. Hindari opini atau penjelasan sebab yang tidak diberikan.',
      'Garis dan batang · pilih perubahan mencolok. Pie chart dan tabel · bandingkan proporsi. Proses · urutkan langkah dan gunakan pasif bila relevan. Peta · jelaskan perubahan fungsi dan posisi. Bedakan masa lalu dan proyeksi.',
      'Latihan Task 1 · The table shows the percentage of adults using three local services. Summarise the main features and make comparisons where relevant.',
      'Contoh overview · Library use declined, while participation in online courses grew and is projected to overtake it.',
      'Task 2 · sekitar 40 menit, minimal 250 kata. Some people believe that public libraries should lend digital devices as well as books. To what extent do you agree or disagree? Nyatakan posisi, jelaskan dua alasan dengan contoh, lalu simpulkan.',
    ],
    [
      ['AvV_PgjYlqU', 'Academic Writing Task 1'],
      ['6wndNASw2YE', 'Describing trends'],
      ['f--9qW3NnQo', 'Pilihan kata Task 2'],
    ],
  ],
};
export function videoLink(code, label) {
  return `<a class="g-video" href="https://www.youtube.com/watch?v=${code}" target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="" referrerpolicy="no-referrer" src="https://i.ytimg.com/vi/${code}/mqdefault.jpg"><span>Video · YouTube<br><b>${esc(label)}</b></span></a>`;
}
export function materials(id) {
  if (!guides[id]) return '';
  const [name, tips, videos] = guides[id];
  return `<details class="s-paper g-res"><summary>Materi & video · ${name}</summary>${tips.map((t, i) => '<p>' + esc(t) + '</p>' + (id === 9 && i === 2 ? '<table><thead><tr><th>Layanan</th><th>2015</th><th>2025</th><th>2030*</th></tr></thead><tbody><tr><td>Library</td><td>64%</td><td>51%</td><td>46%</td></tr><tr><td>Online courses</td><td>12%</td><td>43%</td><td>57%</td></tr><tr><td>Sports hall</td><td>31%</td><td>32%</td><td>33%</td></tr></tbody></table><small>* Proyeksi · data simulasi</small>' : '')).join('')}${id === 7 ? '<details><summary>Cek jawaban Campus</summary><p>10.30 menggantikan 09.00. Bawa laptop dan bertemu di luar perpustakaan. Outside menentukan titik temu.</p></details>' : ''}<div class="g-videos">${videos.map((x) => videoLink(...x)).join('')}</div></details>`;
}
