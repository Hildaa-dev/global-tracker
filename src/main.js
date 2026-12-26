import {initLab} from './controllers/studio/lab.js';
import { initYouTube } from './controllers/studio/youtube.js';
import { initTheme } from './controllers/studio/theme.js';
import { initStudio } from './controllers/studio/events.js';
import { initCoreBackup } from './controllers/core/backup.js';
import { connect } from './controllers/core/controller.js';
import { initCoreEvents } from './controllers/core/events.js';
import { initCoreForms } from './controllers/core/forms.js';
import { initCoreNavigation } from './controllers/core/navigation.js';
import { save } from './controllers/core/store.js';
import { handleDailyActions, initDailyLog } from './controllers/daily/log.js';
import { flushTimer, handleTimerActions, startDailyTracking } from './controllers/daily/timer.js';
import { initDailyVisibility } from './controllers/daily/visibility.js';
import { initLearningEvents } from './controllers/learning/events.js';
import { renderWorkspace } from './controllers/learning/shell.js';
import { initListeningDictation } from './controllers/listening/dictation.js';
import { handleAudioActions, initListeningPlayback } from './controllers/listening/playback.js';
import { handlePlanActions } from './controllers/plan/training.js';
import { handleAdaptiveActions, initPracticeAdaptive } from './controllers/practice/adaptive.js';
import { initPracticeAnnotations } from './controllers/practice/annotations.js';
import { handleLessonActions } from './controllers/practice/lessons.js';
import { handleMockActions } from './controllers/practice/mock.js';
import { handleRecordingActions } from './controllers/practice/packs.js';
import { handlePracticeActions } from './controllers/practice/session.js';
import { initPracticeTimer } from './controllers/practice/timer.js';
import { handleScholarshipActions, initScholarshipsHub } from './controllers/scholarships/hub.js';
import { initVocabularyActions } from './controllers/vocabulary/actions.js';
import { stopwatch } from './models/core/runtime.js';
import { initCoreStore, readRawState } from './models/core/store.js';
import { studyContext } from './models/learning/shell.js';
import { showRecovery } from './views/core/store.js';
import { updateDailyIndicators } from './views/daily/visibility.js';
import { initLearningShell } from './views/learning/shell.js';

// More specific actions must run before the general practice handler.
connect({
  handlers: [
    handleTimerActions,
    handleAudioActions,
    handleScholarshipActions,
    handleAdaptiveActions,
    handleLessonActions,
    handleDailyActions,
    handleRecordingActions,
    handlePlanActions,
    handleMockActions,
    handlePracticeActions,
  ],
  drawWorkspace,
});

function drawWorkspace() {
  if (stopwatch.session && !stopwatch.session.paused) flushTimer();
  renderWorkspace();
  if (stopwatch.session) stopwatch.session.segment = studyContext();
  updateDailyIndicators();
}

function startApp() {
  try {
    initCoreStore();
  } catch (error) {
    console.error('Workspace failed to load', error);
    showRecovery(readRawState());
    return;
  }
  initPracticeTimer();
  initPracticeAnnotations();

  initDailyLog();
  initDailyVisibility();
  initPracticeAdaptive();
  initScholarshipsHub();
  initListeningPlayback();

  initCoreForms();
  initCoreBackup();
  initCoreNavigation();
  initCoreEvents();

  initVocabularyActions();
  initListeningDictation();
  initLearningShell();
  initLearningEvents();
  initStudio();
  initYouTube();
  initLab();
  initTheme();
  startDailyTracking();
  save(false);
  drawWorkspace();
}

startApp();
