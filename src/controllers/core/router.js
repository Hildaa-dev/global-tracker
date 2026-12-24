import { workspace } from '../../models/core/runtime.js';
import { getWeek } from '../../models/core/store.js';
import { careerLab } from '../../views/career/lab.js';
import { career } from '../../views/career/tracker.js';
import { syncNavigation } from '../../views/core/navigation.js';
import { renderRouteError } from '../../views/core/router.js';
import { dailyView } from '../../views/daily/log.js';
import { updateDailyIndicators } from '../../views/daily/visibility.js';
import { dashboard, ielts } from '../../views/plan/dashboard.js';
import { history } from '../../views/plan/history.js';
import { weeklyGuide } from '../../views/plan/home.js';
import { roadmap } from '../../views/plan/roadmap.js';
import { resources } from '../../views/practice/resources.js';
import { practice } from '../../views/practice/views.js';
import { shHub } from '../../views/scholarships/hub.js';
import { $, app } from '../../views/shared/dom.js';
import { stopPracticeAudio } from '../listening/player.js';
import { studioAfterRender } from '../practice/annotations.js';
import { pausePracticeTimer, tickPractice } from '../practice/timer.js';
import { render } from './controller.js';
import { save } from './store.js';

function renderBase() {
  const titles = {
    scholar: 'Beasiswa S2',
    home: 'Minggu ini',
    daily: 'Daily Log',
    overview: 'Jadwal & progres',
    roadmap: 'Roadmap IELTS 2027',
    practice: 'Latihan & evaluasi',
    resources: 'Referensi belajar',
    ielts: 'IELTS & English',
    career: 'Karier internasional',
    history: 'Riwayat & refleksi',
    careerlab: 'Career Lab & radar',
  };
  syncNavigation();
  $('#crumb').textContent = titles[workspace.tab] || 'Workspace';
  try {
    getWeek();
    const view = {
      scholar: shHub,
      home: weeklyGuide,
      daily: dailyView,
      overview: dashboard,
      roadmap,
      ielts,
      career,
      history,
      practice,
      resources,
      careerlab: careerLab,
    }[workspace.tab];
    app.innerHTML = view ? view() : weeklyGuide();
    tickPractice();
    studioAfterRender();
    updateDailyIndicators();
  } catch (err) {
    console.error('[Global Track] Failed to render ' + workspace.tab, err);
    app.innerHTML = renderRouteError(err);
    $('#reload-view').addEventListener('click', () => window.location.reload());
  }
}

function go(t) {
  pausePracticeTimer();
  stopPracticeAudio();
  workspace.tab = t;
  render();
  window.scrollTo({
    top: 0,
    behavior: 'instant',
  });
}

function switchWeek(k) {
  workspace.week = k;
  getWeek();
  save(false);
  render();
}

export { go, renderBase, switchWeek };
