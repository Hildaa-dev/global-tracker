export const quota = { state: null, busy: false, issue: '', tip: '', loading: true };
export const labels = {
  voice: 'Transkripsi',
  writing: 'Writing',
  vocabulary: 'Kosakata',
  speaking: 'Speaking',
  grammar: 'Grammar',
};
export const problems = {
  configuration: 'AI belum tersambung. Cek binding AI dan D1 di Worker.',
  denied: 'Akses ditolak. Buka situs pada alamat Worker utama.',
  login: 'Sesi berakhir. Masuk kembali untuk memakai AI.',
  limit:
    'Batas harian tercapai atau permintaan melebihi sisa batas aman. Latihan lokal tetap tersedia.',
  duplicate: 'Permintaan ini sudah diterima. Tidak dikirim dua kali.',
  rate: 'Maksimal 6 permintaan per menit. Tunggu sebentar.',
  provider: 'Layanan AI belum merespons. Jawaban lo tetap tersedia.',
  invalid: 'Isi jawaban terlebih dahulu. Maksimum 7.500 karakter atau 2 menit suara.',
  size: 'Rekaman terlalu besar. Gunakan rekaman yang lebih pendek.',
  disabled: 'AI sedang nonaktif. Aktifkan melalui panel Kuota AI.',
  offline: 'Tidak bisa menjangkau Worker. Latihan lokal tetap tersedia.',
};
export function status(state = quota.state) {
  if (!state) return { name: 'Lokal', tone: 'quiet', percent: 0 };
  const percent = state.used / 100;
  if (!state.enabled) return { name: 'AI nonaktif', tone: 'quiet', percent };
  if (state.blocked || percent >= 95) return { name: 'Mode lokal', tone: 'stop', percent };
  if (percent >= 85) return { name: 'Konfirmasi', tone: 'stop', percent };
  if (percent >= 70) return { name: 'Hemat kuota', tone: 'warn', percent };
  return { name: percent >= 50 ? 'Cek sisa kuota' : 'AI aktif', tone: 'ready', percent };
}
export async function callStudio(path, body) {
  try {
    const response = await fetch(
      '/api/studio/' + path,
      body
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(65000),
          }
        : { cache: 'no-store', signal: AbortSignal.timeout(10000) },
    );
    if (response.status === 401) return { code: 'login' };
    const result = await response.json();
    return result.state || result.code ? result : { code: 'offline' };
  } catch {
    return { code: 'offline' };
  }
}
export function notice(state) {
  if (!state?.enabled) return '';
  if (state.blocked || state.used >= 9500)
    return 'AI dijeda. Latihan lokal aktif sampai kuota direset.';
  if (state.surge) return 'Lonjakan pemakaian AI, minimal 20% dalam 10 menit. Cek riwayat.';
  if (state.used >= 8500) return 'Kuota hampir habis. Permintaan AI berikutnya perlu konfirmasi.';
  if (state.used >= 7000) return 'Kuota melewati 70%. Utamakan Writing dan Speaking.';
  if (state.used >= 5000) return 'Setengah kuota AI sudah terpakai.';
  return '';
}
