import {
  answer,
  check,
  daily,
  move,
  progress,
  screenDaily,
  source,
} from '../../models/studio/daily.js';
import { feedback, timeText } from '../../views/studio/daily.js';
import { render } from '../core/controller.js';
import { save } from '../core/store.js';
import { $ } from '../../views/shared/dom.js';

let timer,
  ctrl = false;
export function clearDaily() {
  clearInterval(timer);
  ctrl = false;
  $('#ddAudio')?.pause();
}
function refresh() {
  $('#ddFeedback').innerHTML = feedback();
  save(false);
}
function play() {
  const audio = $('#ddAudio');
  audio.currentTime = 0;
  audio.play().catch((error) => {
    if (error.name !== 'AbortError' && audio.isConnected)
      $('#ddFeedback').textContent = 'Audio belum bisa diputar. Coba kontrol audio.';
  });
  $('#ddText').focus({ preventScroll: true });
}
function action(key, value) {
  const s = daily();
  switch (key) {
    case 'home':
      s.selected = null;
      break;
    case 'open':
      s.selected = +value;
      move(progress().index);
      break;
    case 'tab':
      screenDaily.transcript = !!Number(value);
      screenDaily.summary = false;
      break;
    case 'jump':
      move(+value);
      break;
    case 'prev':
      move(progress().index - 1);
      break;
    case 'next':
    case 'skip':
      if (key === 'skip' && !answer().done) answer().skipped = true;
      move(progress().index + 1);
      break;
    case 'play':
      play();
      return;
    case 'check':
      check();
      refresh();
      $('#ddText').focus({ preventScroll: true });
      return;
    case 'reveal':
      answer().reveal = true;
      refresh();
      return;
    case 'retry':
      Object.assign(answer(), { text: '', checked: false, reveal: false });
      $('#ddText').value = '';
      $('#ddText').focus();
      refresh();
      return;
    default:
      return;
  }
  save(false);
  render();
  if (key === 'home') $('#ddBook').open = true;
}
function filter() {
  const q = $('#ddSearch').value.toLowerCase().trim(),
    level = $('#ddLevel').value;
  const items = [...document.querySelectorAll('.dd-list button')];
  for (const item of items)
    item.hidden =
      (!!level && item.dataset.level !== level) || !item.textContent.toLowerCase().includes(q);
  $('#ddBook').open = true;
  $('#ddEmpty').hidden = items.some((b) => !b.hidden);
}
function keys(e) {
  const combined = e.shiftKey || e.metaKey || e.altKey || e.isComposing;
  if (e.type === 'keyup') {
    if (e.key === 'Control' && ctrl && !combined) play();
    ctrl = false;
    return;
  }
  if (!e.repeat) ctrl = e.key === 'Control' && !combined;
  if (combined || e.ctrlKey || e.repeat || e.defaultPrevented || e.target.closest('select')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    action('skip');
  } else if (e.key === 'Enter' && e.target.id === 'ddText') {
    e.preventDefault();
    action('check');
  }
}
export function attachDaily() {
  const root = $('#dailyDesk');
  if (!root) return;
  root.onclick = (e) => {
    const b = e.target.closest('[data-dd]');
    if (b) action(b.dataset.dd, b.dataset.value);
  };
  if ($('#ddBook')) {
    $('#ddSearch').oninput = filter;
    $('#ddLevel').onchange = filter;
    return;
  }
  const text = $('#ddText'),
    audio = $('#ddAudio');
  if (!text) return;
  audio.src = source();
  audio.playbackRate = daily().speed;
  audio.onratechange = () => {
    if (!audio.isConnected) return;
    daily().speed = audio.playbackRate;
    $('#ddSpeed').value = String(audio.playbackRate);
    save(false);
  };
  $('#ddSpeed').onchange = (e) => {
    audio.playbackRate = Number(e.target.value);
  };
  root.onchange = (e) => {
    const key = e.target.dataset.pref;
    if (key) {
      daily()[key] = e.target.checked;
      refresh();
    }
  };
  text.oninput = () => {
    Object.assign(answer(), { text: text.value, checked: false, reveal: false });
    refresh();
  };
  root.onkeydown = root.onkeyup = keys;
  root.onfocusout = () => {
    ctrl = false;
  };
  text.focus({ preventScroll: true });
  timer = setInterval(() => {
    if (document.hidden) return;
    const p = progress();
    $('#ddTime').textContent = timeText(++p.seconds);
    if (p.seconds % 10 === 0) save(false);
  }, 1000);
}
