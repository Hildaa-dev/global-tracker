import { practiceSelection, practiceUI, stopwatch, workspace } from '../../models/core/runtime.js';
import { dailyAccrue } from '../../models/daily/log.js';
import { practiceState } from '../../models/practice/resources.js';
import { draftFor, getSet } from '../../models/practice/session.js';
import { practiceNow } from '../../models/practice/timer.js';
import { updateDailyIndicators } from '../../views/daily/visibility.js';
import { timerDisplay } from '../../views/practice/timer.js';
import { save } from '../core/store.js';
import { stopPracticeAudio } from '../listening/player.js';

function recordPracticeTime() {
  const session = practiceUI.practiceTimerSession;
  if (!session) return;
  const now = practiceNow(),
    delta = now - session.last,
    d = practiceState().drafts[session.id];
  session.last = now;
  if (!d || delta < 0 || delta > 3000) {
    practiceUI.practiceTimerSession = null;
    clearInterval(practiceUI.timerHandle);
    practiceUI.timerHandle = null;
    save(false);
    return;
  }
  if (delta > 0) {
    d.activeMs = Math.max(0, Number(d.activeMs) || 0) + delta;
    save(false);
  }
}

function pausePracticeTimer() {
  if (practiceUI.practiceTimerSession) accruePracticeTimer();
  practiceUI.practiceTimerSession = null;
  clearInterval(practiceUI.timerHandle);
  practiceUI.timerHandle = null;
  if (typeof workspace.state !== 'undefined' && practiceSelection.activeSet) timerDisplay();
}

function resumePracticeTimer() {
  if (
    workspace.tab !== 'practice' ||
    practiceUI.practiceView !== 'test' ||
    !practiceSelection.activeSet ||
    document.hidden
  )
    return;
  if (practiceUI.practiceTimerSession?.id !== practiceSelection.activeSet) {
    pausePracticeTimer();
    draftFor(practiceSelection.activeSet);
    practiceUI.practiceTimerSession = {
      id: practiceSelection.activeSet,
      last: practiceNow(),
    };
  }
  tickPractice();
}

function tickPractice() {
  clearInterval(practiceUI.timerHandle);
  practiceUI.timerHandle = null;
  if (
    workspace.tab !== 'practice' ||
    practiceUI.practiceView !== 'test' ||
    !practiceSelection.activeSet
  ) {
    pausePracticeTimer();
    return;
  }
  if (
    practiceUI.practiceTimerSession &&
    practiceUI.practiceTimerSession.id !== practiceSelection.activeSet
  )
    pausePracticeTimer();
  timerDisplay();
  if (!practiceUI.practiceTimerSession) return;
  practiceUI.timerHandle = setInterval(() => {
    if (document.hidden) {
      pausePracticeTimer();
      return;
    }
    accruePracticeTimer();
    timerDisplay();
  }, 1000);
}

function leavePracticeForeground() {
  pausePracticeTimer();
  stopPracticeAudio();
}

function initPracticeTimer() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leavePracticeForeground();
  });
  document.addEventListener('freeze', leavePracticeForeground);
  window.addEventListener('pagehide', leavePracticeForeground);
}

function accruePracticeTimer() {
  const session = practiceUI.practiceTimerSession,
    id = session?.id,
    s = id && getSet(id),
    d = id && practiceState().drafts[id],
    before = Number(d?.activeMs) || 0;
  recordPracticeTime();
  const delta = (Number(d?.activeMs) || 0) - before;
  if (s && delta > 0 && delta <= 3000 && !stopwatch.session) {
    dailyAccrue(
      {
        id: 'practice-' + id,
        source: 'practice',
        category: 'IELTS',
        skill: s.skill,
        title: s.title,
      },
      delta,
    );
    save(false);
    updateDailyIndicators();
  }
}

export {
  accruePracticeTimer,
  initPracticeTimer,
  leavePracticeForeground,
  pausePracticeTimer,
  recordPracticeTime,
  resumePracticeTimer,
  tickPractice,
};
