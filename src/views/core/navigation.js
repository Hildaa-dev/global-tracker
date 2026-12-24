import { workspace } from '../../models/core/runtime.js';
import { $ } from '../shared/dom.js';

const toolsMenu = $('#toolsMenu'),
  toolsOpen = $('#toolsOpen');

const navNames = {
  overview: 'Jadwal & progres',
  roadmap: 'Roadmap IELTS',
  ielts: 'IELTS & English',
  resources: 'Referensi belajar',
  careerlab: 'Career Lab & radar',
  history: 'Riwayat & refleksi',
};

function syncNavigation() {
  document.querySelectorAll('button[data-tab]').forEach((b) => {
    const selected = b.dataset.tab === workspace.tab;
    b.classList.toggle('active', selected);
    if (selected) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const sub = Object.prototype.hasOwnProperty.call(navNames, workspace.tab),
    current = $('#toolsCurrent');
  toolsOpen.classList.toggle('active', sub);
  if (sub) toolsOpen.setAttribute('aria-current', 'page');
  else toolsOpen.removeAttribute('aria-current');
  current.textContent = sub ? navNames[workspace.tab] : '';
  current.hidden = !sub;
}

function closeTools() {
  if (toolsMenu.open) toolsMenu.close();
  toolsOpen.setAttribute('aria-expanded', 'false');
}

export { closeTools, navNames, syncNavigation, toolsMenu, toolsOpen };
