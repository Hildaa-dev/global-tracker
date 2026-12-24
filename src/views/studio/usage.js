import { quota, labels, status, notice } from '../../models/studio/quota.js';
import { button, goButton, title, esc, meter, row } from './common.js';
const number = (n) => n.toLocaleString('id-ID');
export function usageControl() {
  const { state } = quota;
  const { name, tone, percent } = status();
  const badge = state ? name.replace(/^AI /, '') + ' · ' + Math.floor(percent) + '%' : 'lokal';
  return (
    goButton(quota.loading ? 'Cek AI…' : 'Kuota AI · ' + badge, 11, 's-budget ' + tone) +
    (notice(state) ? `<span class="s-limit">${esc(notice(state))}</span>` : '')
  );
}
export function usagePanel() {
  const { state, issue } = quota;
  const { name, percent } = status();
  const used = state?.used ?? 0;
  return `<section class="s-paper">
 ${title('Workers AI • estimasi aplikasi', 'Kuota AI hari ini')}
 <p>${esc(issue || 'Satu kuota untuk sesi MacBook dan iPad di database yang sama. Reset pukul 07.00 WIB.')}</p>
 ${
   state
     ? `<strong class="s-total">${number(used)} <small>/ 10.000 Neurons</small></strong>
 ${meter(used, 10000)}
 <p>${name} · ${percent.toFixed(1)}% · Sisa sebelum batas aman ${number(Math.max(0, 9500 - used))} Neurons</p>
 ${row(button(state.enabled ? 'Nonaktifkan AI' : 'Aktifkan AI', 'switch', state.enabled ? '0' : '1', 'main'), button('Perbarui', 'refresh'))}`
     : button('Cek koneksi', 'refresh')
 }
 <p class="s-info">AI opsional. Saat lo minta evaluasi, teks dikirim ke Cloudflare. Rekaman hanya dikirim setelah lo memilih transkripsi. Gunakan Workers Free untuk menghindari biaya kelebihan pemakaian. Pemakaian di aplikasi lain tidak dihitung di sini.</p>
 <div class="s-split"><div><h3>Pengaman harian</h3>
 <p>50% · Informasi sisa</p><p>70% · Peringatan hemat</p><p>85% · Konfirmasi per permintaan</p><p>95% · Otomatis kembali ke latihan lokal</p>
 <p>Lonjakan 20% dalam 10 menit memicu peringatan saat situs terbuka. Maksimal 6 permintaan per menit.</p>
 <a href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer">Cek pemakaian resmi di Cloudflare</a></div>
 <div><h3>Pemakaian per fitur</h3>
 ${(state?.features || []).map((f) => `<p>${esc(labels[f.feature])} · ${f.calls} permintaan · ${number(f.units)} Neurons</p>`).join('') || '<p>Belum ada pemakaian tercatat.</p>'}
 <h3>Riwayat terbaru</h3>${(state?.history || []).map((h) => `<p>${new Date(h.time).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB · ${esc(labels[h.feature])} · ${h.cost} · ${{ ok: 'Selesai', pending: 'Dipesan', uncertain: 'Estimasi maksimum', blocked: 'Ditolak' }[h.result]}</p>`).join('')}
 </div></div></section>`;
}
export function refreshStatus() {
  for (const bar of document.querySelectorAll('[data-studio-status]'))
    bar.innerHTML = usageControl();
  const box = document.querySelector('#sFeedback');
  if (box) {
    box.textContent = quota.busy ? 'Memproses permintaan…' : quota.tip || quota.issue;
    box.hidden = !box.textContent;
  }
  for (const b of document.querySelectorAll('.s-ai')) b.disabled = quota.busy;
}
