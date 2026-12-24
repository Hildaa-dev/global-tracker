import { readPreference, storePreference } from '../../models/core/store.js';
import { themeButton } from '../../views/studio/theme.js';
export function initTheme() {
  const pref = 'gt-theme-12',
    system = matchMedia('(prefers-color-scheme: dark)');
  const holder = document.createElement('div');
  holder.className = 'g-theme';
  document.querySelector('.gt-topbar-start').after(holder);
  let mode = readPreference(pref) || 'system';
  function sync() {
    document.documentElement.dataset.theme =
      mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    holder.innerHTML = themeButton(document.documentElement.dataset.theme);
  }
  holder.addEventListener('click', (e) => {
    if (!e.target.closest('button')) return;
    mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    storePreference(pref, mode);
    sync();
  });
  system.addEventListener('change', sync);
  sync();
}
