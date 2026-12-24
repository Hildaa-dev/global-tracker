import { monday } from '../shared/date.js';

const practiceUI = {
  practiceView: 'bank',
  practiceSkill: 'Semua',
  timerHandle: null,
  practiceTimerSession: null,
  inkStore: {},
  careerTab: 'radar',
  mockWeek: null,
  pageIndex: 0,
};

const stopwatch = { selectedDay: null, session: null, intervalId: null };

const player = { audio: null };

const workspace = { state: null, week: monday(), tab: 'home' };

const studyUI = {
  activePane: 0,
  collectionFilter: '',
  skillFilter: '',
  recordingId: '',
  selectionText: '',
  revealedWordId: false,
  currentCardId: '',
  showAnswer: false,
  quiz: null,
  searchQuery: '',
  personalDeck: false,
};

const careerFilters = {
  clFilter: 'Semua',
  clGeo: 'Radar',
  clInterview: 'Semua',
  clProject: 'Semua',
};

const roadmapUI = { roadView: 'plan', phaseChoice: null };

const trainingUI = { index: null, gt42FilterKey: '' };

const practiceSelection = {
  practiceLevel: 'Easy',
  activeSet: null,
  activeAttempt: null,
  resourceType: 'Semua',
  resourceSkill: 'Semua',
};

const scholarshipUI = { shView: 'Ringkasan', shFilter: 'all' };

const annotationUI = { studioSession: null };

export {
  annotationUI,
  careerFilters,
  player,
  practiceSelection,
  practiceUI,
  roadmapUI,
  scholarshipUI,
  stopwatch,
  studyUI,
  trainingUI,
  workspace,
};
