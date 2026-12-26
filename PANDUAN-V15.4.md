# Global Track 15.4

Ekstrak ZIP di Downloads. Dari folder repo Global Track MVC versi 15.3.0, jalankan perintah berikut dengan Node 22.20 atau 24 LTS.

```bash
node ~/Downloads/global-track-v15.4/install.mjs --check &&
node ~/Downloads/global-track-v15.4/install.mjs &&
npm install --include=dev &&
npm run check
```

Installer menyimpan cadangan file yang diganti di samping repo dan melaporkan konflik jika kode berbeda. Setelah pemeriksaan berhasil, jalankan npm run deploy.

## Listening

Di latihan reguler, pilih Putar pada soal yang sedang dikerjakan. Label menunjukkan rentang yang menggunakan rekaman yang sama. Ulang memulai kembali rekaman kelompok. Stop menghentikan suara. Untuk paket dengan satu audio, tombol memutar rekaman lengkap. Pilih Atur suara di atas daftar soal untuk mengganti suara perangkat. Pada tes ulang, tombol memutar sumber rekaman soal. Video YouTube tetap memakai kontrol pemutarnya.

## Pengembangan

- src/models/listening/recordings.js memetakan nomor soal ke rekaman.
- src/views/listening/questionAudio.js merender kontrol dan status pemutaran.
- src/views/practice/questions.js mengatur isian dan opsi jawaban.
- src/controllers/practice/packs.js menangani pemutaran dan pembatalan audio latihan reguler.
- src/styles/workspace.css mengatur tampilan bersama dan interaksi. src/styles/exercises.css mengatur ruang latihan, kartu ulasan dan kontrol audio.

Build lokal berhasil. Perilaku scroll, suara perangkat dan tata letak di browser belum diuji pada rilis ini.
