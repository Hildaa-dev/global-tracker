# Global Track 15.1

Pembaruan untuk repo MVC 14.0.0 atau 15.0.0 yang sudah memiliki Worker dan konfigurasi Cloudflare. Gunakan Node 22.20 atau 24 LTS. Ekspor data lewat Kelola data di perangkat tempat lo belajar. Ekstrak ZIP di Downloads, lalu buka Terminal di repo Global Track lo.

```bash
node ~/Downloads/global-track-v15.1/install.mjs --check &&
node ~/Downloads/global-track-v15.1/install.mjs &&
npm install --include=dev &&
npm run check
```

Installer memeriksa file yang diganti, menjaga konfigurasi Worker dan membuat cadangan file lama di samping repo. Kalau ada konflik, cek daftar file, jangan timpa perubahan sendiri. Perintah di atas berhenti otomatis saat satu langkah gagal. Lihat perubahan dengan git status. Untuk tes browser opsional, jalankan npm run test:browser dengan Chrome terpasang. Sesudah semua pemeriksaan berhasil, jalankan npm run deploy untuk memperbarui website.

## Mulai latihan

1. Ruang IELTS → Listening → Video YouTube. Pilih label Dikte siap dan tombol segmen. Putar tanpa CC, ketik, tekan Enter untuk melihat penilaian dan terjemahan. Shift+Enter membuat baris baru. Ada 16 cuplikan bertimestamp dari 10 video dan dua latihan pembuka VOA. Untuk VOA, jeda setelah pembicara pertama. Tombol sumber mengarah ke referensi tiap cuplikan. Pemutar dapat membulatkan waktu dan ketersediaan video mengikuti penerbit.
2. Acuan dikte tersedia langsung untuk 12 dari 18 video katalog. Enam video berlabel Latihan bebas, video penuh dan tautan sendiri memerlukan teks yang boleh digunakan jika ingin dinilai. Gunakan teks manual atau SRT/VTT. Aplikasi tidak menarik subtitle otomatis dari sembarang URL. Opsi teks sendiri menyimpan perubahan per rentang waktu.
3. Dikte bawaan → Fieldwork berisi 12 segmen audio sintetis orisinal. Campus punya 3 segmen video. Kecocokan saat mengetik disembunyikan dalam mode Exam. Koleksi dikte berisi 36 naskah dengan terjemahan Indonesia setelah diperiksa.
4. Grammar → pilih materi → Campuran. Ada 15 soal dengan enam format per sesi. Sebagian memakai bank yang ada dan dua soal per sesi diambil dari 15 pola transformasi lintas topik. Penilaian memakai kunci acuan, jadi susunan alternatif yang masuk akal bisa berbeda dari kunci. Gunakan Easy, Medium dan Hard untuk target penguasaan materi.
5. Vocabulary Bank → balik kartu untuk melihat IPA perkiraan eSpeak NG dan mendengarkan pengucapan Inggris atau Amerika. Seluruh 1.114 entri bawaan memiliki IPA. Aksen dan suara tergantung browser dan sistem operasi. Kata buatan sendiri di luar katalog tetap bisa dibacakan.
6. Enter memeriksa isian latihan yang didukung. Jawaban singkat memakai input satu baris. Enter di esai tetap membuat paragraf.

## Penyimpanan dan pengujian

Kunci data lama tetap dipakai. Naskah bawaan tersedia di aplikasi tanpa panggilan AI. Setelah pemasangan di server, endpoint terautentikasi /api/studio/transcript/ menyimpan salinan naskah bawaan di tabel gt_transcript_v15 saat diminta jika D1 tersedia. Jawaban pengguna tidak ikut dikirim ke cache ini. Fitur AI lain tetap mengikuti pengaturan lama.

Tes lokal menggunakan SQLite, Chromium dan simulasi untuk layanan eksternal. Cek pemutaran langsung YouTube serta suara UK dan US di perangkat tujuan sesudah deploy. Skor dikte mengukur kecocokan teks dan tidak memprediksi band IELTS.
