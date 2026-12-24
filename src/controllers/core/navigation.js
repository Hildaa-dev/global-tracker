import { studyUI } from '../../models/core/runtime.js';
import { $ } from '../../views/shared/dom.js';
import { readPreference, storePreference } from '../../models/core/store.js';
import { closeTools, navNames, toolsMenu, toolsOpen } from '../../views/core/navigation.js';
import { stopPracticeAudio } from '../listening/player.js';
import { pausePracticeTimer } from '../practice/timer.js';
import { backup } from './backup.js';
import { go } from './router.js';

function initCoreNavigation() {
  document.addEventListener('click', (event) => {
    const b = event.target.closest(
      '.breadcrumb-home[data-tab], .v14-start [data-tab], .v14-feedback [data-tab]',
    );
    if (!b) return;
    if (b.dataset.tab === 'lab9') studyUI.activePane = 5;
    go(b.dataset.tab);
  });
  toolsOpen.addEventListener('click', () => {
    if (toolsMenu.open) return;
    pausePracticeTimer();
    stopPracticeAudio();
    toolsMenu.showModal();
    toolsOpen.setAttribute('aria-expanded', 'true');
  });
  $('#toolsClose').addEventListener('click', closeTools);
  toolsMenu.addEventListener('close', () => toolsOpen.setAttribute('aria-expanded', 'false'));
  toolsMenu.addEventListener('click', (e) => {
    if (e.target === toolsMenu) {
      closeTools();
      return;
    }
    const b = e.target.closest('button[data-tab]');
    if (b && navNames[b.dataset.tab]) {
      closeTools();
      if (b.dataset.tab === 'lab9') studyUI.activePane = 5;
      go(b.dataset.tab);
    }
  });
  $('#toolsBackup').addEventListener('click', () => {
    closeTools();
    backup();
  });
  $('#nav').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) {
      closeTools();
      if (b.dataset.tab === 'lab9') studyUI.activePane = 5;
      go(b.dataset.tab);
    }
  });
  (function () {
    const sidebar = document.getElementById('gt-sidebar'),
      toggle = document.getElementById('gt-sidebar-toggle'),
      close = document.getElementById('gt-sidebar-close'),
      backdrop = document.getElementById('gt-sidebar-backdrop'),
      main = document.querySelector('main');
    if (!sidebar || !toggle || !close || !backdrop || !main) return;
    const narrow = window.matchMedia('(max-width: 1024px)'),
      key = 'gt-sidebar-collapsed-v1';
    let compact = false,
      drawer = false;
    try {
      compact = readPreference(key) === '1';
    } catch {}
    function sync() {
      const mobile = narrow.matches,
        open = mobile ? drawer : !compact;
      document.body.classList.toggle('gt-nav-hidden', !mobile && compact);
      document.body.classList.toggle('gt-nav-drawer', mobile && drawer);
      sidebar.inert = !open;
      sidebar.setAttribute('aria-hidden', String(!open));
      if (mobile && open) {
        sidebar.setAttribute('role', 'dialog');
        sidebar.setAttribute('aria-modal', 'true');
      } else {
        sidebar.removeAttribute('role');
        sidebar.removeAttribute('aria-modal');
      }
      main.inert = mobile && drawer;
      backdrop.hidden = !(mobile && drawer);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
      toggle.title = open ? 'Tutup navigasi' : 'Buka navigasi';
    }
    function closeDrawer(focus = true) {
      if (!drawer) return;
      drawer = false;
      sync();
      if (focus) toggle.focus();
    }
    toggle.addEventListener('click', () => {
      if (narrow.matches) {
        drawer = !drawer;
        sync();
        if (drawer) close.focus();
        else toggle.focus();
      } else {
        compact = !compact;
        try {
          storePreference(key, compact ? '1' : '0');
        } catch {}
        sync();
      }
    });
    close.addEventListener('click', () => {
      if (narrow.matches) closeDrawer();
      else {
        compact = true;
        try {
          storePreference(key, '1');
        } catch {}
        sync();
        toggle.focus();
      }
    });
    backdrop.addEventListener('click', () => closeDrawer());
    sidebar.addEventListener('click', (e) => {
      if (!drawer) return;
      const b = e.target.closest('button[data-tab],#toolsOpen,#backup');
      if (b) closeDrawer(b.id !== 'toolsOpen' && b.id !== 'backup');
    });
    document.addEventListener('keydown', (e) => {
      if (!drawer) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        const nodes = [...sidebar.querySelectorAll('button:not([disabled])')].filter(
          (b) => b.getClientRects().length,
        );
        if (!nodes.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    const changed = () => {
      drawer = false;
      sync();
    };
    if (narrow.addEventListener) narrow.addEventListener('change', changed);
    else narrow.addListener(changed);
    sync();
  })();
}

export { initCoreNavigation };
