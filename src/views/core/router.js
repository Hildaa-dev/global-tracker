import { esc } from '../shared/dom.js';
import { action } from '../shared/ui.js';

function renderRouteError(err) {
  return (
    '<section class="card section"><h2>Halaman belum bisa dibuka</h2><p class="subtitle">Data belajar tetap tersimpan. Coba muat ulang halaman atau kembali ke menu lain.</p><p class="small muted">Detail: ' +
    esc(err?.message || 'Render gagal') +
    '</p><div class="row section"><button class="primary" id="reload-view">Muat ulang</button>' +
    action('Kelola data', 'backup', 'secondary') +
    '</div></section>'
  );
}

export { renderRouteError };
