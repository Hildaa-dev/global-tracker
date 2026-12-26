import { entry, notebook, countWords, path } from '../../models/studio/bookPath.js';
import { filterGrammarList } from '../../views/studio/grammar.js';
import { choosePage, screen } from '../../models/studio/state.js';
import { conversation, draft, media, assess, segment } from '../../models/studio/media.js';
import { writing } from '../../models/studio/writing.js';
import { progress, activeLesson } from '../../models/studio/grammar.js';
import { workspace, studyUI } from '../../models/core/runtime.js';
import { quota } from '../../models/studio/quota.js';
import { toast } from '../../views/shared/ui.js';
import { $ } from '../../views/shared/dom.js';
import { render, practiceAction } from '../core/controller.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { switchAI, refresh, watchUsage } from './quota.js';
import { mediaAction, clearMedia } from './media.js';
import { batchAction, readAction, grammarAction, writeAction, step } from './study.js';
const groups = [
  ['bookDone bookNext step topic stage line revision askW hint example rewrite essay', writeAction],
  ['scheduleG lesson level restart answerG own askG', grammarAction],
  ['question read timed readAgain highlight capture undo', readAction],
  ['batch wordNext skip guess askV', batchAction],
];
async function dispatch(action, key) {
  if (quota.busy && !['stopRecord', 'pause'].includes(action)) {
    toast('Tunggu sebentar, AI sedang memproses jawaban.');
    return;
  }
  if (action === 'switch') return switchAI(key === '1');
  if (action === 'refresh') return refresh();
  if (action === 'pane') {
    if (+key === 11 || +key === 5) refresh();
    choosePage(+key);
    go('lab9');
    return;
  }
  if (action === 'task') {
    practiceAction('pstart', $('#sTask').value);
    return;
  }
  const active = studyUI.activePane;
  const handler = groups.find(([list]) => list.split(' ').includes(action))?.[1] || mediaAction;
  const result = await handler(action, key);
  if (!result) return;
  save(false);
  if (
    action === 'play' ||
    workspace.tab !== 'lab9' ||
    (active !== studyUI.activePane && action !== 'lesson')
  )
    return;
  render();
  if (['answerG', 'level', 'restart'].includes(action))
    document.querySelector('#drills')?.scrollIntoView({ block: 'start' });
  if (action === 'answerG') $('#sGrammar')?.focus({ preventScroll: true });
  if (action === 'lesson' || action === 'topic') window.scrollTo(0, 0);
  if (action === 'essay') $('#sEssay').closest('details').open = true;
}
function onInput({ target: { id, value } }) {
  switch (id) {
    case 'gSearch':
      screen.grammarQuery = value;
      filterGrammarList();
      return;
    case 'bookPage':
      entry().page = value;
      break;
    case 'bookDraft':
      entry().draft = value;
      $('#bookCount').textContent =
        countWords(value) + ' / ' + path[notebook().index][6] + ' kata minimum';
      if (entry().done) {
        entry().done = false;
        document.querySelector('[data-studio=bookDone]').textContent = 'Sudah gue cek';
      }
      break;
    case 'sLine':
      writing().lines[screen.step] = value;
      delete writing().checked[screen.step];
      break;
    case 'sParagraph':
      writing().paragraph = value;
      writing().ai = '';
      break;
    case 'sEssay':
      writing().essay = value;
      writing().essayAI = '';
      break;
    case 'sOwn':
      Object.assign(progress(activeLesson().id), { own: value, checked: false });
      break;
    case 'sDict':
      Object.assign(draft(), { text: value, result: null });
      $('#sGraded').hidden = true;
      $('#sLive').textContent =
        screen.mode !== 'Exam' && value.trim()
          ? 'Kecocokan sementara · ' + assess(segment()[2], value, draft().hints).score + '%'
          : '';
      break;
    case 'sVoice':
      Object.assign(conversation(), { draft: value, ai: '', follow: '' });
      break;
    default:
      return;
  }
  save(false);
}
function onChange({ target: { id, value } }) {
  switch (id) {
    case 'bookIndex':
      notebook().index = Number(value);
      save(false);
      render();
      return;
    case 'sTopic':
      screen.write = +value;
      step(0);
      break;
    case 'sTask':
      screen.task = value;
      return;
    case 'gGroup':
      screen.grammarGroup = value;
      break;
    case 'sFilter':
      screen.filter = value;
      break;
    case 'sLevel':
      screen.level = value;
      break;
    case 'sGroup':
      screen.group = value;
      screen.batch = null;
      break;
    case 'sReading':
      screen.reading = +value;
      screen.quote = '';
      break;
    case 'sMode':
      screen.mode = value;
      media.loop = false;
      break;
    case 'sSpeed':
      screen.speed = +value;
      $('#sVideo').playbackRate = +value;
      return;
    case 'sInterview':
      screen.conversation = +value;
      screen.help = 0;
      break;
    default:
      return;
  }
  render();
  filterGrammarList();
}
export function initStudio() {
  const mobile = matchMedia('(max-width:740px)');
  screen.narrow = mobile.matches;
  mobile.addEventListener('change', () => {
    screen.narrow = mobile.matches;
    const el = document.querySelector('.g-extra');
    if (el) el.open = !mobile.matches;
  });
  watchUsage();
  document.addEventListener('click', (event) => {
    const b = event.target.closest('[data-studio]');
    if (!b) return;
    dispatch(b.dataset.studio, b.dataset.val).catch((err) => {
      console.error(err);
      toast('Aksi belum berhasil. Coba lagi.');
    });
  });
  document.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.keyCode === 229 ||
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.isComposing ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const selector = {
      sAnswer: '[data-studio="read"][data-val=""]',
      sLine: '[data-studio="line"]',
      sGuess: '[data-studio="guess"]',
      sGrammar: '[data-studio="answerG"][data-val=""]',
      sDict: '[data-studio="dictate"]',
      ytAnswer: '[data-youtube="grade"]',
      nText: '[data-nine="check"]',
    }[event.target.id];
    if (!selector) return;
    const button = document.querySelector(selector);
    if (!button || button.disabled) return;
    event.preventDefault();
    button.click();
  });
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    if (
      selection?.toString().trim() &&
      $('#sPassage')?.contains(selection.anchorNode) &&
      $('#sPassage').contains(selection.focusNode)
    )
      screen.quote = selection.toString().trim().slice(0, 400);
  });
  window.addEventListener('pagehide', clearMedia);
}
