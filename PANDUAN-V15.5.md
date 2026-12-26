# Global Track 15.5

Ekstrak ZIP di Downloads. Dari folder repo Global Track MVC versi 15.4.0, jalankan perintah berikut dengan Node 22.20 atau 24 LTS.

```bash
node ~/Downloads/global-track-v15.5/install.mjs --check &&
node ~/Downloads/global-track-v15.5/install.mjs &&
npm install --include=dev &&
npm run check
```

Installer membuat cadangan di samping repo dan berhenti jika isi file sumber berbeda dari versi dasar. Tidak perlu mengganti konfigurasi Cloudflare. Deploy tetap terpisah.

## Ruang IELTS → Listening

Pilih Dikte atau Shadowing, lalu B1, B2 atau C1. Tiap level memuat 20 video. Ada total 214 penggalan pendek dari transkrip bertanda waktu. Level adalah perkiraan untuk latihan, bukan sertifikasi video. Tautan sumber subtitle tercantum di bawah pemutar. Arsip video dan Dikte bawaan menyimpan akses ke latihan lama.

- Tekan Mulai untuk memutar satu penggalan. Ulang kembali ke awal penggalan. Nonaktifkan Berhenti otomatis untuk mendengar kelanjutan video. Presisi batas dipengaruhi pemutar dan koneksi. Kecepatan mengikuti dukungan video. Jika embed diblokir, tautan YouTube membuka video di sekitar waktu mulai tanpa kontrol latihan otomatis.
- Di Dikte, Mudah menunjukkan huruf pertama, Normal memberi panjang kata dan Sulit menyamarkan panjang. Huruf besar dan tanda baca luar diabaikan. Kata yang dibuka tidak mendapat poin. Skor memakai jumlah kata yang cocok tanpa bantuan dibagi jumlah kata acuan ditambah kata ekstra. Persentase transkrip menghitung penggalan selesai. Jawaban lengkap pertama dicatat sekali. Coba lagi mengosongkan jawaban dan petunjuk untuk latihan ulang.
- Di Shadowing, dengarkan, tirukan, rekam lalu bandingkan. Izinkan mikrofon di HTTPS atau localhost. Audio bersifat sementara dan hilang saat berpindah penggalan. IPA otomatis per kata merupakan perkiraan, terutama untuk nama, angka dan bunyi dalam percakapan. Tandai selesai mencatat latihan mandiri tanpa menilai aksen.
- Label Reading tampil di atas paragraf. Nilai pada kartu dan riwayat Ruang IELTS memakai maksimal satu desimal.
