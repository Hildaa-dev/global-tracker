import { practiceUI, stopwatch, workspace } from '../../models/core/runtime.js';
import { dailyAccrue, dailyStore } from '../../models/daily/log.js';
import { studyContext } from '../../models/learning/shell.js';
import { practiceNow } from '../../models/practice/timer.js';
import { today } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import { updateDailyIndicators } from '../../views/daily/visibility.js';
import { render } from '../core/controller.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { accruePracticeTimer, resumePracticeTimer } from '../practice/timer.js';
import { startReminders } from './reminders.js';

function checkpoint() {
  const store = dailyStore();
  if (stopwatch.session)
    store.resumeSession = {
      meta: {
        ...stopwatch.session.meta,
      },
      ms: stopwatch.session.ms,
    };
  else delete store.resumeSession;
  save(false);
}

function clear() {
  clearInterval(stopwatch.intervalId);
  stopwatch.intervalId = null;
}

function markPaused() {
  if (!stopwatch.session || stopwatch.session.paused) return;
  stopwatch.session.paused = true;
  clear();
  checkpoint();
}

function flushTimer() {
  if (!stopwatch.session || stopwatch.session.paused) return;
  const now = practiceNow(),
    delta = now - stopwatch.session.last;
  stopwatch.session.last = now;
  if (!Number.isFinite(delta) || delta < 0 || delta > 15000) {
    if (document.hidden) markPaused();
    return;
  }
  if (delta > 0) {
    stopwatch.session.ms += delta;
    dailyAccrue(stopwatch.session.segment || stopwatch.session.meta, delta);
    checkpoint();
  }
}

function tickStopwatch() {
  if (!stopwatch.session || stopwatch.session.paused) return;
  flushTimer();
  if (document.hidden) markPaused();
  updateDailyIndicators();
}

function pauseStudyTimer(repaint = true) {
  if (!stopwatch.session || stopwatch.session.paused) return;
  flushTimer();
  markPaused();
  if (repaint && workspace.tab === 'daily') render();
  else updateDailyIndicators();
}

function resumeStudyTimer() {
  if (!stopwatch.session || !stopwatch.session.paused) return;
  if (practiceUI.practiceTimerSession) accruePracticeTimer();
  stopwatch.session.last = practiceNow();
  stopwatch.session.segment = studyContext();
  stopwatch.session.paused = false;
  clear();
  stopwatch.intervalId = setInterval(tickStopwatch, 1000);
  checkpoint();
  if (workspace.tab === 'daily') render();
  else updateDailyIndicators();
}

function stopStopwatch(flush = true, repaint = true) {
  if (!stopwatch.session) return;
  if (flush) flushTimer();
  if (practiceUI.practiceTimerSession) accruePracticeTimer();
  const ended = stopwatch.session;
  stopwatch.session = null;
  clear();
  checkpoint();
  updateDailyIndicators();
  if (repaint && workspace.tab === 'daily') render();
  return ended;
}

function startStopwatch(category, skill, title) {
  if (stopwatch.session) stopStopwatch(true, false);
  if (practiceUI.practiceTimerSession) accruePracticeTimer();
  stopwatch.session = {
    meta: {
      id: 'manual-' + uid(),
      source: 'stopwatch',
      category,
      skill,
      title,
    },
    last: practiceNow(),
    ms: 0,
    paused: false,
  };
  stopwatch.session.segment = studyContext();
  clear();
  stopwatch.intervalId = setInterval(tickStopwatch, 1000);
  checkpoint();
  stopwatch.selectedDay = today();
  go('daily');
  updateDailyIndicators();
}

function startDailyTracking() {
  const saved = dailyStore().resumeSession;
  if (
    saved?.meta?.id &&
    typeof saved.meta.title === 'string' &&
    Number.isFinite(saved.ms) &&
    saved.ms >= 0
  ) {
    stopwatch.session = {
      meta: saved.meta,
      ms: saved.ms,
      last: practiceNow(),
      paused: true,
    };
    stopwatch.session.segment = studyContext();
    render();
  }
  startReminders();
}

function handleTimerActions(a) {
  if (a === 'ptoggle' && !practiceUI.practiceTimerSession && stopwatch.session?.paused)
    resumeStudyTimer();

  if (a === 'g7continue' || a === 'timer-toggle') {
    if (stopwatch.session?.paused) {
      resumeStudyTimer();
      if (
        workspace.tab === 'practice' &&
        practiceUI.practiceView === 'test' &&
        !practiceUI.practiceTimerSession
      )
        resumePracticeTimer();
    } else if (a === 'timer-toggle') pauseStudyTimer();
    return true;
  }
  return false;
}

export {
  checkpoint,
  flushTimer,
  handleTimerActions,
  pauseStudyTimer,
  resumeStudyTimer,
  startDailyTracking,
  startStopwatch,
  stopStopwatch,
};
