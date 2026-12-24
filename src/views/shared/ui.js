import { workspace } from '../../models/core/runtime.js';
import { range } from '../../models/shared/date.js';
import { pct } from '../../models/shared/ui.js';
import { $, esc } from './dom.js';

let toastTimer;

function toast(s) {
  const t = $('#toast');
  t.textContent = s;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function bar(a, b, color = '') {
  return (
    '<div class="progress ' +
    color +
    '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
    Math.min(100, pct(a, b)) +
    '"><span style="width:' +
    Math.min(100, pct(a, b)) +
    '%"></span></div>'
  );
}

const option = (v, s, label = v) =>
  '<option value="' +
  esc(v) +
  '" ' +
  (String(v) === String(s) ? 'selected' : '') +
  '>' +
  esc(label) +
  '</option>';

const selectOptions = (list, s) => list.map((v) => option(v, s)).join('');

const field = (label, name, value = '', placeholder = '', type = 'text', cls = '') =>
  '<div class="field ' +
  cls +
  '"><label for="f-' +
  name +
  '">' +
  esc(label) +
  '</label><input id="f-' +
  name +
  '" name="' +
  name +
  '" type="' +
  type +
  '" value="' +
  esc(value) +
  '" placeholder="' +
  esc(placeholder) +
  '"></div>';

const textField = (label, name, value = '', placeholder = '', cls = '') =>
  '<div class="field ' +
  cls +
  '"><label for="f-' +
  name +
  '">' +
  esc(label) +
  '</label><textarea id="f-' +
  name +
  '" name="' +
  name +
  '" placeholder="' +
  esc(placeholder) +
  '">' +
  esc(value) +
  '</textarea></div>';

const selectField = (label, name, options, value, cls = '') =>
  '<div class="field ' +
  cls +
  '"><label for="f-' +
  name +
  '">' +
  esc(label) +
  '</label><select id="f-' +
  name +
  '" name="' +
  name +
  '">' +
  selectOptions(options, value) +
  '</select></div>';

const roleOptions = (s) => workspace.state.roles.map((r) => option(r.id, s, r.name)).join('');

const badge = (label, color) =>
  '<span class="badge ' + (color || '') + '">' + esc(label) + '</span>';

const priorityBadge = (p) => badge(p, p === 'Tinggi' ? 'amber' : p === 'Rendah' ? '' : 'teal');

const weekHeader = () =>
  '<div class="week-picker"><button class="icon" data-action="prev" aria-label="Minggu sebelumnya">‹</button><span class="date">' +
  esc(range(workspace.week)) +
  '</span><button class="icon" data-action="next" aria-label="Minggu berikutnya">›</button></div>';

const head = (over, title, sub) =>
  '<div class="page-head"><div><div class="overline">' +
  over +
  '</div><h1>' +
  title +
  '</h1><p class="subtitle">' +
  sub +
  '</p></div>' +
  weekHeader() +
  '</div>';

const sectionHead = (title, sub, btn = '') =>
  '<div class="section-head between"><div><h2>' +
  title +
  '</h2>' +
  (sub ? '<p>' + sub + '</p>' : '') +
  '</div>' +
  btn +
  '</div>';

const action = (label, act, style = 'secondary', id = '') =>
  '<button class="' +
  style +
  '" data-action="' +
  act +
  '" ' +
  (id ? 'data-id="' + esc(id) + '"' : '') +
  '>' +
  label +
  '</button>';

const empty = (title, desc) =>
  '<div class="empty"><strong>' + title + '</strong>' + desc + '</div>';

const numInput = (name, val, min, max, step) =>
  '<input id="f-' +
  name +
  '" name="' +
  name +
  '" type="number" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" value="' +
  esc(val) +
  '">';

export {
  action,
  badge,
  bar,
  empty,
  field,
  head,
  numInput,
  option,
  priorityBadge,
  roleOptions,
  sectionHead,
  selectField,
  selectOptions,
  textField,
  toast,
  weekHeader,
};
