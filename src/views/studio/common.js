import { esc } from '../shared/dom.js';
export { esc };
export const button = (label, action, id = '', type = '') =>
  `<button type="button" class="s-btn ${type}" data-studio="${action}" data-val="${esc(id)}">${esc(label)}</button>`;
export const goButton = (label, id, type = '') => button(label, 'pane', id, type);
export const options = (list, value) =>
  list
    .map((item, i) => {
      const [key, label] = Array.isArray(item) ? item : [item, item];
      return `<option value="${esc(key)}" ${String(value) === String(key) ? 'selected' : ''}>${esc(label ?? i)}</option>`;
    })
    .join('');
export const row = (...items) => `<div class="s-row">${items.join('')}</div>`;
export const title = (label, text) =>
  `<span class="s-kicker">${esc(label)}</span><h2>${esc(text)}</h2>`;
export const field = (label, id, value = '', placeholder = '', max = 6000) =>
  `<label class="s-field">${esc(label)}<textarea id="${id}" rows="4" maxlength="${max}" placeholder="${esc(placeholder)}" lang="en" spellcheck="false">${esc(value)}</textarea></label>`;
export const shortField = (label, id, value = '', placeholder = '', max = 90, words = 1) =>
  `<label class="s-field">${esc(label)}<input class="answer-compact" style="width:${words === 1 ? '16ch' : words > 6 ? '60ch' : '32ch'};max-width:100%" id="${id}" type="text" maxlength="${max}" value="${esc(value)}" placeholder="${esc(placeholder)}" lang="en" autocomplete="off" spellcheck="false"></label>`;
export const meter = (n, max) =>
  `<progress value="${Math.min(n, max)}" max="${max || 1}"></progress>`;
export const output = (text) => (text ? `<div class="s-reply">${esc(text)}</div>` : '');
export const runAI = (label, action, id = '') => button(label, action, id, 's-ai');
export const skillNames = {
  0: 'Kosakata',
  6: 'Reading',
  7: 'Listening',
  8: 'Speaking',
  9: 'Writing',
  10: 'Grammar',
};
