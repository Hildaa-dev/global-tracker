import { practiceSelection, practiceUI } from '../../models/core/runtime.js';

import { getAttempt, getSet } from '../../models/practice/session.js';
import { practiceBank } from '../listening/playback.js';
import { action } from '../shared/ui.js';
import { practiceHistory } from './history.js';
import { mockPanel } from './mock.js';
import { practiceResult } from './results.js';
import { practiceTest } from './session.js';

function practice() {
  if (practiceUI.practiceView === 'test' && practiceSelection.activeSet)
    return practiceTest(getSet(practiceSelection.activeSet));
  if (practiceUI.practiceView === 'result' && practiceSelection.activeAttempt)
    return practiceResult(getAttempt(practiceSelection.activeAttempt));
  return (
    '<div class="page-head"><div><div class="overline">IELTS ACADEMIC</div><h1>Latihan & evaluasi</h1><p class="subtitle">Soal original bergaya IELTS · Easy · Medium · Hard · feedback berbasis bukti.</p></div>' +
    action('Referensi belajar', 'goresources') +
    '</div><div class="road-nav"><button class="' +
    (practiceUI.practiceView === 'bank' ? 'active' : '') +
    '" data-action="pview" data-id="bank">Bank soal</button><button class="' +
    (practiceUI.practiceView === 'history' ? 'active' : '') +
    '" data-action="pview" data-id="history">Hasil & kelemahan</button><button class="' +
    (practiceUI.practiceView === 'mock' ? 'active' : '') +
    '" data-action="pview" data-id="mock">Mock dua mingguan</button></div>' +
    (practiceUI.practiceView === 'history'
      ? practiceHistory()
      : practiceUI.practiceView === 'mock'
        ? mockPanel()
        : practiceBank())
  );
}

export { practice };
