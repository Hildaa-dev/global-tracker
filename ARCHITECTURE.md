# Global Track V10.0.1 | Panduan MVC

Paket ini memigrasikan **frontend Global Track** dengan format data lama `global-track-v1`. Termasuk V8, V9, V9.1 dan V9.2. Tidak perlu instal V9.2 dulu. Aplikasi tetap memakai HTML, CSS dan JavaScript. Folder ini perlu Worker yang sudah ada di project lama. Login, endpoint anotasi, binding D1, migrasi database dan rahasia Cloudflare tetap dikelola oleh project tersebut.

## Pasang di Mac

1. Di situs yang biasa dipakai, pilih **Kelola data → Ekspor semua data**. Simpan JSON di luar repo. Ulangi di iPad jika catatan lokal berbeda. Installer hanya mencadangkan kode di komputer.
2. Ekstrak ZIP perbaikan di Downloads. Gunakan folder global-track-mvc-fix. Buka Terminal di folder repo lama yang berisi `web/`, `worker/`, `scripts/` dan `package.json`. Gunakan Node.js 22.20.0 atau versi yang kompatibel. Periksa `git status` untuk mengenali perubahan lokal.
3. Jalankan pemeriksaan awal jika ingin melihat daftar berkas yang akan dipindahkan.

```bash
node ~/Downloads/global-track-mvc-fix/install.mjs --check
```

4. Pasang dan uji dari folder repo lama.

```bash
node ~/Downloads/global-track-mvc-fix/install.mjs && npm install --include=dev && npm run check
```

Tanda `&&` membuat Terminal berhenti jika satu langkah gagal. Setelah `npm run check` berhasil, jalankan `npm run test:browser` bila Chrome tersedia. Jika npm gagal setelah installer selesai, ulangi `npm install --include=dev && npm run check` di folder project. Jika pemeriksaan struktur gagal, periksa nama folder project dan pesan yang dicetak. Jangan menambahkan penanda versi palsu atau mengganti package.json secara manual.

Installer memindahkan folder `web/`, build lama dan kedua berkas package yang tersedia ke folder cadangan di samping repo. Lokasinya dicetak di Terminal. Aplikasi memakai frontend dari paket ini. Formulir standar `action="/logout"` di halaman lama dipertahankan. Perubahan HTML, JavaScript, bank soal atau CSS yang lo tulis sendiri di `web/` perlu dibandingkan dengan cadangan dan dipindahkan manual bila masih diperlukan. Installer tidak mengubah `worker/`, `wrangler.toml`, `drizzle/`, file rahasia, README lama atau Git remote. Jika aturan build lama di README menyebut `web/`, ikuti panduan ini untuk V10.

Installer memeriksa kunci penyimpanan, format data, navigasi dan tempat penyisipan aset Worker. Komentar penanda versi hanya dipakai untuk label. Pemeriksaan akan berhenti sebelum instalasi jika struktur project tidak cocok atau folder baru sudah ada. Installer tidak memanggil npm, Git atau Cloudflare. Jika `npm install` gagal, periksa pesan npm sebelum deploy. Perintah tersebut menyelaraskan lockfile dengan dependensi tambahan dari project lo. Setelah lockfile masuk Git, gunakan `npm ci` pada clone baru.

## Struktur dan alur

| Bagian | Tanggung jawab | Mulai baca di |
| --- | --- | --- |
| Entry point | Memuat state, mendaftarkan handler dan menggambar halaman pertama | `src/main.js` |
| Model | Aturan belajar, perhitungan, akses data dan penyimpanan | `src/models/core/store.js` dan `src/models/practice/attempts.js` |
| View | Markup, form, kartu, tampilan skor dan kanvas | `src/views/vocabulary/cards.js` dan `src/views/practice/results.js` |
| Controller | Merespons klik, input, navigasi dan siklus hidup halaman | `src/controllers/core/router.js` dan `src/controllers/vocabulary/actions.js` |
| Konten | Katalog kosakata, soal dan pembahasan | `src/data/` |
| Presentasi | Kerangka halaman, tiga sampel audio lama, CSS | `public/` dan `src/styles/` |
| Build | Membundel modul, memasukkan aset ke Worker dan membuat salinan untuk tes lokal | `scripts/build.mjs` |

Contoh alur **Kumpulkan latihan** dimulai di `src/controllers/practice/session.js`. Controller mengecek isian kosong dan menghentikan timer. Model `src/models/practice/attempts.js` memproses draf sekali, memanggil `scoring.js`, dan menghubungkan hasil ke log mingguan serta Writing Tracker melalui ID yang sama. Controller menyimpan perubahan dan meminta tampilan baru. View `src/views/practice/results.js` menampilkan hasil.

Untuk **Vocabulary Bank**, lihat `src/models/vocabulary/catalog.js` untuk pencarian dan filter, `cards.js` untuk menyimpan dan menilai kartu, serta `quiz.js` untuk memeriksa jawaban. Jadwal review ada di `src/models/learning/schedule.js`. Tombol di `src/views/vocabulary/cards.js` mengirim aksi ke `src/controllers/vocabulary/actions.js`.

## Aturan saat mengubah kode

- Model mengimpor Model dan data saja. Simpan aturan penilaian, transformasi data dan akses penyimpanan di sini. State sesi yang tidak perlu disimpan setiap kali ada klik ada di `src/models/core/runtime.js`.
- View dapat membaca Model dan menyusun tampilan dari View lain. Gunakan `esc()` dari `src/views/shared/dom.js` untuk teks yang berasal dari user atau file impor. Daftarkan listener di Controller.
- Controller boleh mengimpor Model dan View. Hindari query penyimpanan, permintaan jaringan dan markup di handler klik. Untuk tombol latihan baru, kembalikan `true` ketika aksi ditangani dan `false` untuk aksi milik handler lain.
- `tests/architecture.test.mjs` memeriksa arah import dan siklus melalui grafik dependensi esbuild. Tes juga mendeteksi beberapa pola DOM, markup dan penyimpanan yang salah tempat. Tes pola ini melengkapi code review.
- Pertahankan ID soal, ID kartu, nama atribut yang dipakai handler, serta kunci lama `global-track-v1` dan `global-track-ink-v1`. Jika format tersimpan berubah, tambahkan migrasi dan tes dengan data lama.
- Untuk kosakata baru, tambahkan objek dengan ID unik di `src/data/vocabulary.json`. Ikuti bidang `level`, `category`, `term`, `meaning`, `example`, dan `kind` pada entri sejenis. Tulis contoh yang memuat istilahnya. Jangan gunakan ulang ID yang sudah ada.
- Untuk set baru, tambahkan data di file skill dalam `src/data/practice/` lalu tambahkan ID ke `order.json`. Periksa logika paket 20 soal di `src/models/practice/bank.js`. Urutan sumber memengaruhi paket lama. Jika mengubah susunan paket yang sudah dikerjakan, pertahankan versi lama dan gunakan ID baru.
- Kode dalam `dist/` dibuat otomatis. Ubah sumber lalu jalankan build ulang. Hanya aset hasil build yang dibundel dan dipadatkan.

## Verifikasi dan rilis

| Perintah | Fungsi |
| --- | --- |
| `npm run format` | Merapikan source dengan Prettier |
| `npm run lint` | Menjalankan ESLint |
| `npm test` | Menguji MVC, bank soal, penilaian, review dan Writing Tracker |
| `npm run check` | Lint, tes dan build Worker ke `dist/server/index.js` |
| `npm run test:browser` | Menguji navigasi, kartu, review, timer, penyimpanan, hasil latihan dan tampilan sempit di Chrome lokal |
| `npm run dev` | Membuat build dan menjalankan Wrangler lokal dengan pengaturan project |
| `npm run deploy` | Menjalankan check dan menerbitkan lewat Wrangler |

Tes browser memerlukan Google Chrome. Untuk Chromium lain, isi `CHROME_PATH` dengan lokasi executable. Tes membuka profil sementara, menggunakan aset lokal dan memblokir koneksi eksternal. Tes tidak memeriksa login produksi atau sinkronisasi D1 antarperangkat.

Sebelum push, cek `git status` dan `git diff --stat`. Jika `web/` dilacak Git, gunakan `git add -u -- web` untuk mencatat pemindahan versi lama. Tambahkan file baru secara eksplisit.

```bash
git add src public tests scripts/build.mjs package.json package-lock.json .prettierrc.json eslint.config.js ARCHITECTURE.md
git diff --cached --stat
```

Jangan sertakan cadangan, `.env`, `.dev.vars`, `.wrangler/`, `dist/`, `node_modules/` atau ekspor progres. Jika ada auto-deploy GitHub, gunakan alur push yang biasa dipakai. Untuk deployment manual, jalankan `npm run deploy` dari root repo lama setelah pengujian lolos. Tidak perlu membuat database atau secret baru.

Sesudah deploy, buka alamat Worker yang sama pada profil browser lama. Cari tulisan **Ruang IELTS · V10**, cek hasil latihan terdahulu, lalu buka soal yang sama di Mac dan iPad dan uji satu coretan. Riwayat utama tetap lokal per browser dan origin. D1 digunakan untuk coretan. Jika data lokal rusak, halaman pemulihan menyediakan unduhan data mentah sebelum diperbaiki.

## Kembali ke versi sebelumnya

Simpan dulu perubahan baru. Pindahkan `src/`, `public/`, `tests/`, `.prettierrc.json`, `eslint.config.js`, `ARCHITECTURE.md`, `scripts/build.mjs` dan kedua file package V10 ke folder terpisah di luar repo. Salin isi folder cadangan yang dicetak installer ke root repo dengan struktur yang sama. Di macOS, gabungkan isi `scripts/` dan pertahankan skrip lain di dalamnya. Jalankan instalasi dependensi serta build versi lama. Jika V10 sudah dipublikasikan, deploy ulang versi yang dipilih. Jangan menghapus data situs dari browser.
