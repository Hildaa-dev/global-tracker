import { esc } from '../shared/dom.js';

const learningButton = (label, cmd, id = '', main = false) =>
  `<button type="button" class="${main ? 'primary' : 'secondary'}" data-nine="${cmd}" data-key="${esc(id)}">${esc(label)}</button>`;

const sectionCard = (title, html) =>
  `<section class="card section"><h2>${esc(title)}</h2>${html}</section>`;

const wordField = (label, key, val = '', req = false) =>
  `<label>${label}<input name="${key}" value="${esc(val)}" maxlength="400" ${req ? 'required' : ''}></label>`;

export { learningButton, sectionCard, wordField };
