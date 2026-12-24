import { materials } from '../studio/resources.js';
import { studioHeader, home, logView } from '../studio/hub.js';
import { grammar } from '../studio/grammar.js';
import { writingView } from '../studio/writing.js';
import { readingView } from '../studio/reading.js';
import { listeningView, speakingView } from '../studio/media.js';
import { usagePanel } from '../studio/usage.js';
import { batchView } from '../studio/batch.js';
import { studyUI } from '../../models/core/runtime.js';
import { savedWords, sectionNames } from '../../models/learning/store.js';
import { renderReviews, renderSkillMap } from './review.js';
import { learningButton } from './ui.js';
import { renderDictation } from '../listening/dictation.js';
import { $, app } from '../shared/dom.js';
import { renderVocabulary } from '../vocabulary/collection.js';
import { renderWriting } from '../writing/challenge.js';

function filterSavedWords() {
  let n = 0;
  for (const el of app.querySelectorAll('[data-word]')) {
    el.hidden = !el.dataset.word.includes(studyUI.collectionFilter.toLowerCase());
    if (!el.hidden) n++;
  }
  if ($('#none9')) $('#none9').hidden = n > 0 || !studyUI.collectionFilter;
}

function initLearningShell() {
  const crumb = $('.breadcrumb');
  const textNode = Array.from(crumb.childNodes).find(
    (node) => node.nodeType === 3 && node.textContent.includes('Workspace'),
  );
  if (textNode) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'breadcrumb-home';
    button.dataset.tab = 'home';
    button.textContent = 'Workspace';
    textNode.replaceWith(button);
  }
  $('#nav [data-tab="practice"]').insertAdjacentHTML(
    'afterend',
    '<button type="button" data-tab="lab9" class="side-link"><svg aria-hidden="true" class="side-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v15"/></svg>Ruang IELTS</button>',
  );
  document.body.insertAdjacentHTML(
    'beforeend',
    '<button type="button" hidden class="primary" id="nCapture" data-nine="capture">Simpan kosakata</button>',
  );
}

function renderStudyBanner(count, done) {
  return (
    '<div class="card nBar"><div><strong>Ruang IELTS · V14</strong><p>' +
    count +
    ' review jatuh tempo · ' +
    (done ? 'Kalimat hari ini selesai' : '3 kalimat hari ini') +
    '</p></div><div class="row">' +
    learningButton('Buka ruang', 'page', 5) +
    learningButton(count ? 'Review sekarang' : 'Kalimat harian', 'page', count ? 1 : 4, true) +
    '</div></div>'
  );
}

function renderLearningWorkspace(total, rows) {
  const id = studyUI.activePane;
  const pages = [
    () => batchView() + renderVocabulary(),
    () => renderReviews(rows),
    () => logView() + renderSkillMap(rows),
    renderDictation,
    renderWriting,
    () => home(total, savedWords().length),
    readingView,
    listeningView,
    speakingView,
    writingView,
    grammar,
    usagePanel,
  ];
  const tools = sectionNames
    .slice(1, 5)
    .map((name, i) => learningButton(name, 'page', i + 1, id === i + 1))
    .join('');
  return (
    '<div class="n9 studio">' +
    studioHeader() +
    materials(id) +
    pages[id]() +
    '<div class="s-row s-tools">' +
    tools +
    '</div></div>'
  );
}
export { filterSavedWords, initLearningShell, renderStudyBanner, renderLearningWorkspace };
