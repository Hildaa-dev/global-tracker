# Global Track V13 — Theme & Grammar Academy

## Update aman dari V12

1. Ekspor backup data melalui menu Kelola data & cadangan di web sebelum update.
2. Ekstrak ZIP ke Downloads. Buka Terminal di repo Global Track yang sudah terhubung GitHub (bukan direktori ZIP).
3. Periksa, pasang, dan jalankan pemeriksaan.

```bash
git status
node ~/Downloads/global-track-v13/install.mjs --check
node ~/Downloads/global-track-v13/install.mjs
npm install --include=dev
npm run check
```

Installer memeriksa fingerprint sumber dan isi paket sebelum menulis. Ia menolak file kustom yang tidak dikenali dan membuat cadangan file yang diubah di sibling directory. Jika ada konflik, jangan paksa overwrite; kirim daftar konflik untuk merge. Installer tidak memindahkan data browser, tidak mereset database, tidak mengganti APP_PASSWORD atau username, dan tidak menjalankan deploy. Paket ini tidak memuat secret, wrangler.toml, D1, PDF buku, atau node_modules.

Setelah pemeriksaan sukses:

```bash
git status --short
git add src tests package.json package-lock.json PANDUAN-V13.md
git diff --cached --stat
git commit -m "V13 theme fixes and expanded grammar academy"
git push origin main
npm run deploy
```

Jika Cloudflare Workers Builds sudah terhubung ke GitHub dan berhasil deploy otomatis, tidak perlu npm run deploy kedua kali. Sesudah deploy buka kembali URL lama, gunakan Cmd+Shift+R bila browser masih menampilkan versi lama. Cek label Ruang IELTS · V13.

## Yang berubah

- Theme menggunakan palette yang terpusat dan color-scheme. Warna legacy mengikuti light-dark() pada browser modern. Warna background, tombol aktif, hover, border, teks, dan field memiliki kontras yang lebih konsisten tanpa menimpa semua elemen anak.
- Tombol matahari/bulan menggantikan select theme. Tema sistem diikuti sampai user memilih terang atau gelap secara eksplisit; preferensi lama dipertahankan.
- Radius panel 12px dan kontrol 8px, ruang isi card serta jarak antar card lebih konsisten. Lingkaran progress dan radio tetap bulat.
- Radio di test dan modal retest tidak lagi mengikuti ukuran input teks; gunakan row clickable serta radio 16px.
- Grammar Academy: 118 materi (17 ID legacy dipertahankan + 101 materi baru). Semua dikelompokkan berdasarkan 9 kelompok; filter level, status, kelompok, dan pencarian. Materi baru dibuat dari penjelasan asli, tiga worked examples dengan koreksi, pola, aplikasi, sumber pendalaman, dan drill 15 item per difficulty. Angka 118 × 15 × 3 = 5.310 item latihan terstruktur, bukan 5.310 soal independen: sebagian merupakan variasi nama/konteks dan format soal dari pola latihan yang sama. Grammar assessment internal bukan IELTS band.
- Easy: pilih bentuk. Medium: isi bagian kosong. Hard: perbaiki bentuk salah. Ketik 'no article' jika diminta zero article. Hasil dan penjelasan spesifik tersimpan menggunakan struktur progres yang sudah ada. Tautan dari modal materi singkat menuju Academy tersedia untuk topik yang terpetakan.
- Pada desktop panduan materi di kanan; pada HP panduan dapat dituju melalui link dekat judul.
- Fitur Writing, Listening, Reading, Speaking, karier, beasiswa, timer, AI usage, D1, anotasi, serta backup dipertahankan. Tidak ada model AI baru dan latihan grammar tidak memerlukan AI.

## Referensi kurikulum

Sumber: Raymond Murphy, English Grammar in Use, 5th ed. (2019); Betty S. Azar, Understanding and Using English Grammar, 3rd ed. Rujukan dalam materi menunjuk unit/bab/topik untuk dibaca lebih jauh. Topik buku digabung dalam jalur bertahap, tidak menyalin halaman, tabel atau latihan buku. Label A1–C2 adalah tingkat internal berbasis kebutuhan belajar, bukan penetapan resmi kedua buku. Pembahasan bukan pengganti penuh setiap rincian kedua textbook.

| Kelompok | Lingkup |
|---|---|
| Fondasi | Be, struktur kalimat, agreement, present, questions, possessives, article, noun dan determiner (Murphy 1–4, 49–52, 69–91; Azar 1–2, 5–8) |
| Tenses & time | Past, perfect, progressive, irregular verbs, time dan future (Murphy 5–25; Azar 1–4) |
| Modals & conditionals | Ability, possibility, obligation, requests, wish, conditional dan modal perfect (Murphy 26–41, 114–115; Azar 9–10, 20) |
| Voice & reporting | Passive, causative, reported speech, indirect questions (Murphy 42–52; Azar 11–12, 15) |
| Clauses & coherence | Relative, noun, adverb, coordinating clauses; conjunction dan connectors (Murphy 92–97, 113–120; Azar 12–13, 16–19) |
| Verb patterns | Gerund, infinitive, purpose, perception, participles (Murphy 53–68; Azar 14–15, 18) |
| Adjectives & adverbs | Order, intensifier, comparative, superlative, adverb positions (Murphy 98–112) |
| Prepositions & collocations | Waktu, tempat, gerak, noun/verb/adjective patterns, phrasal verbs (Murphy 121–145) |
| Advanced writing | Nominalisation, emphasis, hedging, comparison, inversion, punctuation |

British Council LearnEnglish dan Cambridge Dictionary English Grammar Today tersedia sebagai sumber lanjutan. Materi lama mempertahankan video resource-nya. Cakupan baru belum memiliki video terverifikasi satu per satu. Materi grammar sendiri bukan format soal IELTS resmi; aplikasikan di Writing dan Speaking.

## Rekomendasi pemakaian

- Mulai dengan topik B1 yang muncul dalam error log; kembali ke A1/A2 bila salah pada fondasinya.
- Maksimal 2–4 topik per minggu sesuai alokasi gabungan IELTS/karier/beasiswa. Lakukan latihan ulang 1–7 hari kemudian; jangan mengejar seluruh kartu sekaligus.
- Satu materi dianggap dikuasai internal setelah dua hasil minimal 85% dan satu contoh kalimat sendiri yang sudah lo cek. Band 8.0 tetap perlu pengukuran empat skill secara terpisah dengan mock resmi dan penilaian yang tepat.

## Verifikasi

Unit/domain tests, browser smoke test, alur studio dengan AI mock, pengaturan tema, pencarian materi, radio fixture modal legacy dan viewport 1440, 1180, 820, 390, 360 px diuji pada Chromium lokal. Perangkat fisik dan deployment Cloudflare real belum diuji dari sini.

```bash
npm run test:browser
```

Untuk pengujian browser dengan Chromium tertentu, atur CHROME_PATH ke executable browser tersebut. 
