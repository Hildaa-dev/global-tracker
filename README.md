# Global Track — IELTS & Karier

Source export dari versi Site terbaru (23 Desember 2026), dengan desain glossy, panel Semua Alat, weekly focus dan perbaikan timer. Tidak ada data akun, credential Sites, hasil latihan, ataupun database pribadi dalam ZIP.

## Struktur

- `web/index.html`: HTML UI.
- `web/style.css`, `glass.css`, `navigation.css`: styling.
- `web/app.js` serta file JS lainnya: dashboard, roadmap, latihan, Study Studio, Career Lab, weekly guide.
- `worker/index.mjs`: backend opsional untuk sinkronisasi coretan.
- `drizzle/0000_ink.sql`: tabel database D1.
- `scripts/build.mjs`: bundler Worker tanpa framework.

## Opsi A — Deploy static (termudah)

Tidak perlu npm install atau build. Upload seluruh **isi folder web/** ke static hosting (jangan hanya upload index.html).
Jika host meminta output/publish directory, isi `web`; build command kosong.
Untuk mencoba di Mac, jalankan dari root proyek:

```sh
python3 -m http.server 8000 --directory web
```

Buka http://localhost:8000. Semua tracker, timer, soal, penilaian objektif, coretan dan backup berjalan secara lokal di browser. Konfigurasi default `web/config.js` mematikan cloud sync. Jawaban Writing/Speaking tetap memerlukan feedback manusia/ChatGPT. Deploy static tidak menyediakan login ataupun sinkronisasi antar perangkat; gunakan kontrol akses hosting jika tidak ingin situs bisa dilihat orang lain.

## Opsi B — Cloudflare Workers + D1 (sinkronisasi coretan)

Versi portable ini mengganti identitas khusus ChatGPT Sites dengan autentikasi HTTP Basic single-owner di seluruh Worker. Gunakan hanya melalui HTTPS dengan password unik acak minimal 20 karakter. Ini bukan sistem multi-user; jangan gunakan kredensial yang sama untuk banyak orang. Jangan simpan password di source code, repository, frontend atau konfigurasi.

1. Pastikan Node.js dan npm tersedia, lalu jalankan:

```sh
npx wrangler login
npx wrangler d1 create global-track-ink
```

2. Salin database_id keluaran CLI ke `wrangler.toml`, lalu:

```sh
npx wrangler d1 execute global-track-ink --remote --file=drizzle/0000_ink.sql
npm run build
npx wrangler deploy
npx wrangler secret put APP_PASSWORD
```

Masukkan password saat diminta (jangan tulis di perintah). Worker menolak seluruh request sampai secret yang valid diset. Jika ingin mengubah username, edit APP_USERNAME di wrangler.toml; default: owner. Deploy ulang bila mengubah konfigurasi.

3. Buka URL HTTPS Worker di iPad dan MacBook; masuk dengan username dan password yang sama. Buka soal serta halaman worksheet yang sama. Gunakan Mode tulis di iPad, Mode lihat di MacBook. Hanya coretan yang tersinkron; hasil latihan, tracker, jawaban, dan timer masih tersimpan per browser.

Opsional: gunakan Cloudflare Access atau auth SSO yang tervalidasi untuk deployment organisasi; mode single-owner di atas tidak menyediakan akun individu, logout aplikasi, rate limit login, ataupun audit log. Browser mungkin menyimpan kredensial Basic Auth sampai sesi browser ditutup. Jangan menjadikan API ini publik tanpa autentikasi.

Docs: https://developers.cloudflare.com/workers/wrangler/commands/d1/ dan https://developers.cloudflare.com/workers/wrangler/commands/

## Pindah data

Di Site lama, buka Kelola data & cadangan → Ekspor JSON. Di domain baru, Impor JSON. Backup mencakup catatan lokal dan coretan yang telah tersimpan pada browser asal; coretan yang hanya berada di database layanan lama perlu dibuka/dimuat dulu sebelum ekspor. Data cloud lama tidak otomatis ikut ke database baru. Pindahkan data secara pribadi; jangan commit backup.

Radar mingguan yang ada sebelumnya dikirim oleh automasi ChatGPT; source code tidak menyertakan automasi tersebut atau scraping otomatis. Tracking lowongan bisa diperbarui manual.

## Validasi

Front-end dan Worker dapat dibangun tanpa dependency aplikasi. Uji deployment eksternal di domain Cloudflare milikmu; belum ada akun atau resource Cloudflare eksternal yang dibuat untuk export ini.
