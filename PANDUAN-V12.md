# Global Track V12 · Ruang IELTS

Pembaruan ini memasang kode pada repo Global Track milik lo. Ia memakai Worker, alur login, nama situs dan D1 yang sudah ada. Tidak ada kredensial dalam paket. Tidak perlu menyalin ulang APP_PASSWORD. Semua latihan lokal tetap bisa dipakai tanpa menyalakan AI.

## Instal di Mac

1. Di situs lama, masuk ke **Kelola data** dan ekspor semua data. Lakukan juga di iPad kalau progresnya berbeda. Simpan JSON di luar repo. Cadangan otomatis installer hanya mencakup source yang berubah.
2. Ekstrak ZIP di Downloads. Hasilnya satu folder bernama `global-track-v12` yang berisi `install.mjs` dan `release.json`. Jangan masukkan folder installer ke repo.
3. Buka Terminal di folder repo lama yang memuat `package.json`, `worker/index.mjs` dan `wrangler.toml`. Gunakan Node 22.20 seperti pada Mac lo. Cek folder dan versi.

```bash
pwd
git status
node -v
node ~/Downloads/global-track-v12/install.mjs --check
```

4. Jika pemeriksaan lolos, jalankan satu rangkaian ini. Setiap langkah berikutnya berjalan hanya jika langkah sebelumnya berhasil.

```bash
node ~/Downloads/global-track-v12/install.mjs && npm install --include=dev && npm run check
```

Installer membuat folder cadangan di samping repo. Versi MVC diperbarui per file. Perubahan lokal yang bertabrakan akan dilaporkan sebelum pemasangan. File Worker, pengaturan akun dan binding D1 tetap dipakai. Installer menambahkan bagian `[ai]` dengan `binding = "AI"` di wrangler.toml bila belum ada. Untuk mempertahankan konfigurasi apa adanya, gunakan opsi `--local` pada dua perintah installer. Opsi ini melewatkan penambahan binding. Jika sebelumnya sudah terhubung, matikan AI dari panel Kuota AI.

Bila source masih memakai folder `web` lama yang kompatibel, installer memasang frontend MVC di `src` dan `public`. Folder `web` dibiarkan utuh sebagai arsip. Build baru memakai `src/main.js`. Periksa bahwa `main` di konfigurasi mengarah ke `dist/server/index.js` dan binding D1 bernama `global_track_ink` atau `DB`. Jangan buat D1 baru atau ganti ID D1 untuk upgrade ini.

5. Jalankan tes browser kalau Chrome terpasang. Tes ini memakai situs lokal tiruan. Tidak memakai akun AI pribadi.

```bash
npm run test:browser
```

Peringatan tentang SQLite eksperimental di Node 22 saat tes adalah informasi. Pastikan hasil tes nol gagal dan build berhasil. Jika installer berhenti, jangan jalankan deploy. Lihat nama file yang disebut. Jangan paksa timpa perubahan lokal.

## Deploy sekali

Untuk cara manual yang biasa lo pakai, jalankan dari repo lama setelah lolos pemeriksaan.

```bash
npm run deploy
```

Untuk repo yang terhubung dengan Cloudflare Workers Builds, commit dan push dapat memicu deploy otomatis. Pilih satu jalur deployment. Untuk menyimpan pembaruan di Git, tinjau perubahan terlebih dahulu. Pastikan tidak ada token, kata sandi, file ekspor, kredensial atau catatan pribadi yang ikut ditambahkan.

```bash
git status --short
git diff --stat
git add src public server scripts/build.mjs scripts/compose.mjs tests package.json package-lock.json wrangler.toml PANDUAN-V12.md
git diff --cached --stat
```

Jika dari versi pra-MVC, sertakan juga `eslint.config.js` dan `.prettierrc.json`. Setelah daftar benar, gunakan perintah berikut.

```bash
git commit -m "Add Global Track V12 IELTS studio and AI budget controls"
git push origin main
```

Tidak perlu mengunggah ZIP, `install.mjs`, `release.json`, `dist`, `node_modules`, `.wrangler`, `.dev.vars`, `.env`, atau cadangan. Jika perlu kembali, gunakan versi deployment sebelumnya di Cloudflare atau pulihkan file dalam `original` dari folder cadangan sesuai `files.json`. Hindari menghapus file yang sudah diedit lagi. Simpan ekspor JSON sebelum mengganti versi.

## Verifikasi

Buka alamat Worker yang sama dengan yang dipakai sebelumnya. Masuk lalu pilih **Ruang IELTS**. Cari label **IELTS ACADEMIC · V12**, enam kartu dan tombol **Kuota AI**. Tidak perlu tes awal. Jika tampilan lama masih ada, periksa nama Worker dan version ID hasil deploy, lalu muat ulang dengan Cmd Shift R. Jangan hapus data situs karena progres tersimpan di browser.

Periksa kartu yang pernah disimpan, hasil latihan, data karier dan beasiswa. Coba juga coretan lama. Coretan mengikuti koneksi D1 yang sudah ada. Progres latihan, draf, transkrip dan riwayat memakai penyimpanan lokal per browser dan ikut ekspor JSON. Sinkronisasi antarperangkat untuk kuota AI tidak menyinkronkan seluruh progres.

## Cara pakai dalam 20 menit

- **Grammar** selama 5 menit. Mulai dari Subject–verb agreement atau Prepositions & gerunds. Jawab lima soal. Tinjau kesalahan di bawahnya. Easy berupa pilihan, Medium mengisi dengan petunjuk dan Hard mengoreksi bentuk yang salah. Ada 17 materi, tiap materi punya 15 variasi per tingkat berbasis pola. Dua hasil beruntun minimal 85% dan satu contoh yang lo cek sendiri menandai penguasaan. Hasil di bawah 85% ditinjau besok dan hasil lain tujuh hari lagi.
- **Listening** selama 5 menit. Putar satu dari tiga segmen video pendek Campus. Ketik, periksa kata yang hilang, lalu tirukan. Easy memberi huruf awal, Medium menutupi kata, Hard tanpa petunjuk. Exam memakai satu pemutaran pada kecepatan normal per percobaan. Kata yang dibuka tidak mendapat poin. Ada opsi video milik lo dengan subtitle Inggris SRT atau VTT terpisah, sampai 150 segmen. File media itu perlu dipilih lagi saat memuat ulang. Gunakan Koleksi dikte untuk latihan lama.
- **Fokus ketiga** selama 10 menit. Hari berikutnya memilih hasil Reading atau recall yang masih lemah dari tujuh hari terakhir, atau rotasi keterampilan jika belum ada kelemahan terukur. Latihan tanpa skor tidak mendapat band buatan. Gunakan timer Daily Log bila ingin waktu masuk catatan belajar.

**Writing** punya empat topik dan 24 kalimat. Pilih topik, terjemahkan enam kalimat, cek petunjuk dan dua versi contoh. Gabungkan menjadi paragraf, simpan revisi dan ulang tujuh hari kemudian. Koreksi lokal hanya mengenali pola tertentu. Untuk esai terjadwal, buka latihan bertimer. Untuk evaluasi AI tempel instruksi, data dan draf pada panel Writing.

**Reading** memakai 35 bacaan lama dan satu bacaan baru dengan 13 soal. Blok teks dalam satu paragraf untuk menandai atau menyimpan frasa. Gunakan tes bertimer untuk mode pena yang lama.

**Vocabulary Bank** menyediakan 800 kartu lama, 36 idiom dan 278 kolokasi baru. Paket recall memuat maksimal lima kartu. Yang benar keluar dari antrean recall. Yang sulit masuk Review. Kalau satu kategori habis, pilih kategori lain atau Semua. Setelah katalog habis, lanjutkan review serta tambahkan kata dari bacaan sendiri. Tidak ada unduhan kosakata baru otomatis. Contoh dan urutan level adalah panduan latihan, bukan daftar frekuensi resmi IELTS.

**Speaking** punya tujuh skenario tiga giliran. Rekam dan tekan Stop sebelum berganti halaman. Rekaman tersimpan sementara di tab dan bisa diunduh. Pilih Transkripsi AI hanya jika ingin mengirim audio ke Cloudflare. Periksa transkrip lalu minta feedback dan pertanyaan lanjutan. Tanpa AI, ketik jawaban dan gunakan pertanyaan yang sudah disiapkan. Browser harus mengizinkan mikrofon pada HTTPS. Transkrip belum cukup untuk menilai pelafalan.

## AI dan kuota

Pastikan akun benar-benar memakai Workers Free di [dashboard Cloudflare](https://dash.cloudflare.com/). Buka **Ruang IELTS**, pilih **Kuota AI**, lalu **Aktifkan AI** jika lo setuju pemrosesan oleh Cloudflare. Pengaturan di D1 berlaku untuk semua perangkat yang memakai Worker ini. Tidak ada permintaan model otomatis ketika membuka latihan. Uji dengan satu kalimat pendek, lalu cek angka dan riwayat. Tombol nonaktif memblokir permintaan baru.

| Estimasi pemakaian harian | Respons aplikasi |
| --- | --- |
| 50% | Informasi sisa |
| 70% | Peringatan untuk menghemat |
| 85% | Minta konfirmasi jika permintaan diperkirakan mencapai ambang ini |
| 95% | Tolak permintaan yang akan melampaui batas dan lanjutkan lokal |
| Tambahan 2.000 Neurons dalam 10 menit | Peringatan lonjakan berdasarkan riwayat terbaru |

Notifikasi tampil di situs. Tidak ada push, SMS, atau email saat situs tertutup. Panel meminta pembaruan tiap menit saat Ruang IELTS terlihat. Jika sisa kuota tidak cukup untuk satu permintaan, Worker dapat menolak lebih awal. Maksimal enam permintaan per menit. Kegagalan dengan hasil yang belum pasti dapat tetap dihitung secara konservatif.

Angka adalah estimasi penggunaan Global Track. Alokasi resmi Workers AI sebesar 10.000 Neurons per hari direset pukul 07.00 WIB. Penggunaan dari aplikasi lain di akun yang sama tidak masuk hitungan lokal. Workers Paid bisa menagih kelebihan, sehingga pengaman ini tidak menjamin tagihan nol. Cek [ketentuan resmi](https://developers.cloudflare.com/workers-ai/platform/pricing/).

## Catatan teknis V12

- `src/models/studio` mengelola data, penilaian, antrean dan latihan. `src/views/studio` menyusun antarmuka. `src/controllers/studio` menghubungkan interaksi, media dan penyimpanan. `src/data/studio` memuat kolokasi, idiom dan pola soal. Data baru berada di `studio11` dalam `global-track-v1`. Jangan ubah ID kartu lama.
- `scripts/compose.mjs` menyisipkan endpoint ke hasil build setelah pemeriksaan login yang sudah ada. `server/endpoint.js` memvalidasi permintaan. `server/ledger.js` mencatat estimasi dengan reservasi SQL bersyarat dan ID unik. `server/coach.js` membatasi prompt dan memilih Llama 3.3 70B atau Whisper Large V3 Turbo. AI dapat keliru. Jangan kirim data pribadi murid atau info sensitif.
- Saat koneksi tersedia, dua tabel `gt_ai_v11` dan `gt_ai_v11_config` dibuat otomatis. Tabel menyimpan status, waktu, fitur, ID acak dan estimasi. Teks dan audio tidak dicatat di ledger. Riwayat lama dibersihkan saat ada permintaan baru. Tidak ada migrasi tabel coretan.
- Jika panel bertuliskan lokal, pastikan sudah masuk, bagian `[ai]` memiliki `binding = "AI"` dan binding database tersedia untuk Worker yang benar. Cek [dokumentasi binding](https://developers.cloudflare.com/workers-ai/get-started/workers-wrangler/). Jalankan ulang deploy jika konfigurasi baru hanya berubah di Mac.
- Dokumen ini menggantikan panduan instalasi versi lama. Jalankan `npm run check` sebelum deploy. Tes Worker menggunakan SQLite dalam memori, model tiruan dan kredensial acak sekali pakai. Pengujian lokal tidak memeriksa paket billing atau konektivitas akun produksi.

## Catatan upgrade dari V11

Versi ini memakai server V11 dan tetap menyimpan ID data lama. Setelah upgrade, panel Arsip V11 dalam unit Grammar menampung jawaban dari set 20 soal sebelumnya. Skor yang sudah selesai tetap masuk riwayat. Set baru terdiri atas 15 soal per tingkat. Ke latihan berpindah ke bawah materi. Tambah ke ulangan menjadwalkan materi hari ini. Lihat filter Perlu diulang pada daftar Grammar. Tanda centang pada urutan menunjukkan sudah menuntaskan set. Dikuasai memerlukan dua hasil minimal 85% dan contoh mandiri.

Tema Sistem, Terang dan Gelap tersedia pada bilah atas. Pilihan disimpan di browser. Pada HP, buka panel prasyarat atau urutan belajar di atas pelajaran. Video dibuka di YouTube dan memerlukan koneksi internet. Thumbnail dimuat dari YouTube. Materi dan soal asli disusun dengan melihat contoh format Cambridge IELTS Academic 17–20 serta catatan pengguna. Buku dan rekaman Cambridge tidak dikemas dalam situs. Latihan ini bukan tes resmi.

Jika memakai Git dari V11, tinjau git status dan git diff. Sertakan src, tests, package.json, package-lock.json, dan PANDUAN-V12.md. Jangan masukkan PDF, file rahasia, atau file ekspor.
