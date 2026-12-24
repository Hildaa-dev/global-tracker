import { action } from '../shared/ui.js';

function renderBackupFields() {
  return (
    '<div class="form-stack"><p>Catatan tersimpan di penyimpanan lokal browser ini, bukan pada akun cloud. Gunakan ekspor untuk mencadangkan atau memindahkan data ke perangkat lain.</p><div class="row">' +
    action('Ekspor semua data', 'export', 'primary') +
    action('Impor cadangan', 'import') +
    '</div><div class="note">Impor mengganti seluruh catatan lokal. Ekspor cadangan lama terlebih dahulu.</div></div>'
  );
}

export { renderBackupFields };
