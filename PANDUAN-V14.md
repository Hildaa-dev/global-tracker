# Global Track V14 — IELTS Coach & Roadmap

## Cara memasang

1. Ekspor backup data dari menu Kelola data di website lama.
2. Ekstrak ZIP ke Downloads. Terminal harus berada di repo Global Track yang telah di-deploy, bukan di dalam folder ZIP.
3. Jalankan:

```bash
git status
node ~/Downloads/global-track-v14/install.mjs --check
node ~/Downloads/global-track-v14/install.mjs
npm install --include=dev
npm run check
```

Installer mengenali fingerprint V13 dan versi sebelumnya, membuat cadangan file yang diubah di folder sibling, dan berhenti tanpa menulis bila mendeteksi konflik. Tidak mereset localStorage/D1, mengganti password, atau melakukan deploy. ZIP tidak berisi secret, database, konfigurasi akun, PDF buku, node_modules atau data pengguna.

```bash
git status --short
git add src tests package.json package-lock.json PANDUAN-V14.md
git diff --cached --stat
git commit -m "V14 IELTS targets, YouTube dictation and speaking feedback"
git push origin main
npm run deploy
```

Jika Workers Builds berhasil deploy otomatis setelah push, tidak perlu deploy kedua kalinya. Gunakan URL Worker lama dan Cmd+Shift+R jika masih menampilkan versi lama. Cek label Ruang IELTS · V14.

## Mulai belajar
- Home: Mulai belajar → latihan dan review → mock dua mingguan → rekomendasi gap.
- Workspace di breadcrumb kembali ke Minggu ini.
- Roadmap menampilkan target terpisah untuk empat skill, overall dan aktual dari full mock terakhir dengan empat band valid. Target stretch, bukan prediksi. EF SET 43 (B1), R52 (B2), L34 (A2); W/S belum terukur pada baseline.
- Mock 21 kali, setiap 14 hari (10 Januari–17 Oktober 2027). Full diagnostic pertama, sectional pada Jan–Feb berikutnya sesuai kebutuhan, full mock sejak Maret apabila siap. Geser tanggal dalam minggu terkait; mock ekstra opsional. Bila tes resmi dimajukan, ubah tanggal ujian di Roadmap.
- Catat band L/R/W/S berdasarkan hasil sumber resmi atau penilai; raw /40 tidak ditafsirkan sebagai band. Empat band lengkap menghasilkan overall rata-rata dibulatkan ke half band. Rekomendasi dari gap, bukan diagnosis jenis error; catat 2–3 error dari soal saat review. Hasil lama tidak dihapus. Rekomendasi memakai mock selesai terbaru; daily plan hari berikutnya menyesuaikan skill non-Listening yang masih tertinggal.

## YouTube Listening
- Pilih video dari 18 pilihan awal atau tambahkan link/ID sendiri. Native player memakai youtube-nocookie.com; tidak perlu API key. Pilih timestamp awal/akhir; kontrol kecepatan, play/pause dan captions sesuai dukungan YouTube. Jika embedding dilarang, buka video di YouTube.
- Koreksi akurat hanya jika tersedia **teks acuan** sesuai segmen. Tempel teks dari transkrip yang berhak digunakan atau impor file SRT/VTT milik lo (maksimal 1 MB, 150 segmen; maksimal 20 video dengan subtitle). Pilih cue, player dibulatkan ke detik. Cocokkan segmen audio sebelum menilai.
- Ketik tanpa melihat CC. Skor dihitung secara lokal saat mengetik (word matching), tekan Periksa untuk melihat kata yang terlewat atau tambahan. Bukan penilaian band. Tidak menebak transkrip, mengunduh audio YouTube atau merayapi subtitle yang tidak tersedia. Simpan catatan dan tandai selesai.
- Mode Dikte bawaan masih ada dan memiliki kunci jawaban asli. Katalog video awal + direktori 12 sumber, sebagian berupa tautan pencarian kanal. Ketersediaan/izin embed ditentukan pemilik video; pemutaran jaringan nyata tidak diuji dalam lingkungan pengujian lokal.
- Referensi YouTube: https://developers.google.com/youtube/player_parameters dan https://developers.google.com/youtube/v3/docs/captions/download

## Speaking
- Pilih Rekam + koreksi AI jika Workers AI telah diaktifkan. Tekan Stop, sistem mengirim audio untuk transkripsi dan teks untuk koreksi (dua permintaan). Audio tersedia sementara dalam tab; unduh sebelum pindah pertanyaan. Teks dan feedback disimpan.
- Jika kuota habis, provider gagal atau mikrofon tidak tersedia, Rekam lokal dan jawaban ketik tetap dapat digunakan. Feedback AI berdasarkan transkrip, tidak menilai pelafalan atau memberikan band resmi. Evaluasi pronunciation dengan mendengar ulang/penilai.
- Kuota harian dan batas aplikasi V13 tetap berlaku.

## Grammar
- 147 materi (118 sebelumnya + 29 C1/C2 baru), 15 item pada setiap difficulty. Ada 3 pola inti dengan variasi konteks dan format per materi baru, bukan 15 latihan independen. Penjelasan, contoh, koreksi dan aplikasi tersedia.
- Tambahan mencakup perfect infinitives, modal perfect passive, indirect questions, implied conditions, reporting verbs, tense/aspect, participle, complex agreement, formal relative clauses, scope, collocations, parallelism, punctuation, concession, inversion dan nuansa modal.
- Label CEFR merupakan pengelompokan belajar internal. Referensi: British Council Grammar, Cambridge Dictionary English Grammar Today; video topik baru ditautkan ke pencarian YouTube, bukan video spesifik satu per satu. Tidak ada jaminan Band 8 dari penyelesaian seluruh grammar.

## QA
- npm run check dan tes browser (termasuk browser desktop dan viewport 1180/820/390/360px).
- Tes browser memakai simulasi embed eksternal, microphone fixture, dan AI mock. Tidak memanggil Workers AI nyata, tidak mengubah deployment aktif, tidak menguji perangkat iPad fisik.
