import { practiceSelection, practiceUI } from '../../models/core/runtime.js';
import { practiceState } from '../../models/practice/resources.js';
import { getSet } from '../../models/practice/session.js';
import { elapsed, timerText } from '../../models/practice/timer.js';
import { $ } from '../shared/dom.js';

function timerDisplay() {
  const el = $('#practice-clock'),
    s = getSet(practiceSelection.activeSet),
    d = practiceState().drafts[practiceSelection.activeSet];
  if (!el || !s || !d) return;
  const remain = s.minutes * 60 - elapsed(d),
    running = practiceUI.practiceTimerSession?.id === practiceSelection.activeSet;
  el.textContent = remain < 0 ? '+' + timerText(-remain) : timerText(remain);
  el.classList.toggle('overtime', remain < 0);
  const status = $('#practice-timer-status'),
    button = $('#practice-timer-toggle');
  if (status)
    status.textContent = running
      ? remain < 0
        ? 'Waktu latihan tambahan'
        : 'Timer berjalan'
      : 'Timer dijeda';
  if (button) {
    button.textContent = running ? 'Jeda' : 'Lanjutkan timer';
    button.setAttribute('aria-pressed', String(!running));
  }
}

export { timerDisplay };
