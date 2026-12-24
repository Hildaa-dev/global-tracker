import { options } from './common.js';
export const themeButton = (mode) =>
  `<select aria-label="Tema tampilan" title="Tema tampilan">${options(
    [
      ['system', 'Sistem'],
      ['light', 'Terang'],
      ['dark', 'Gelap'],
    ],
    mode,
  )}</select>`;
