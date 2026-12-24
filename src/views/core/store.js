import { $, app } from '../shared/dom.js';
import { toast } from '../shared/ui.js';

function showSaveStatus(ok, show) {
  if (ok) {
    $('#saved').innerHTML = '<b></b> Tersimpan di perangkat';
    if (show) toast('Perubahan tersimpan');
  } else {
    $('#saved').textContent = 'Gagal menyimpan — buat cadangan';
    toast('Penyimpanan browser tidak tersedia. Ekspor data Anda.');
  }
}

function showRecovery(raw) {
  app.innerHTML =
    '<section class="card section"><h1>Data lokal belum bisa dibuka</h1><p>Data asli tetap disimpan. Periksa izin penyimpanan browser atau unduh salinan untuk diperiksa.</p><a id="rescue" download="global-track-recovery.json">Unduh data lokal</a></section>';
  try {
    if (raw != null)
      $('#rescue').href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    else $('#rescue').hidden = true;
  } catch {
    $('#rescue').hidden = true;
  }
}

export { showRecovery, showSaveStatus };
