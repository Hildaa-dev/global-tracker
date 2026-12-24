import { practiceUI, stopwatch } from '../../models/core/runtime.js';
import { dailyDay, dailyFind, dailyRecord, dailyStore } from '../../models/daily/log.js';
import { today } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import {
  renderDailyReflectionFields,
  renderDailySessionModalContent,
  renderDailySettingsFields,
  renderStartSessionFields,
} from '../../views/daily/log.js';
import { updateDailyIndicators } from '../../views/daily/visibility.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { dailyAllowNotifications, dailyCheckReminder } from './reminders.js';
import { pauseStudyTimer, startStopwatch, stopStopwatch } from './timer.js';
import { adaptiveBack, adaptiveHide } from './visibility.js';

function dailySessionModal(date, id) {
  const s = id ? dailyFind(date, id) : null;
  if (id && !s) return;
  const body = renderDailySessionModalContent(s);
  modal(s ? 'Catat hasil sesi' : 'Catat belajar di luar website', body, (d) => {
    if (s) {
      s.note = d.note.trim();
      return;
    }
    if (
      date > today() ||
      !d.title.trim() ||
      !Number.isFinite(+d.minutes) ||
      +d.minutes <= 0 ||
      +d.minutes > 720
    ) {
      toast('Isi judul dan durasi 1–720 menit pada tanggal yang sudah berjalan.');
      return false;
    }
    const meta = {
      id: 'entry-' + uid(),
      source: 'manual-entry',
      category: d.category,
      skill: d.skill,
      title: d.title.trim(),
    };
    dailyRecord(date, meta, Number(d.minutes) * 60000);
    dailyFind(date, meta.id).note = d.note.trim();
  });
}

function dailyReflection(date) {
  const day = dailyDay(date),
    readOnly = date > today();
  if (readOnly) return;
  modal('Refleksi harian · ' + date, renderDailyReflectionFields(day), (data) => {
    if (data.completed && !data.reflection.trim()) {
      toast('Tulis dulu apa yang benar-benar selesai.');
      return false;
    }
    const x = dailyDay(date, true);
    x.reflection = data.reflection.trim();
    x.next = data.next.trim();
    x.completed = !!data.completed;
  });
}

function dailySettings() {
  const st = dailyStore().settings;
  modal('Target dan reminder harian', renderDailySettingsFields(st), (d) => {
    if (
      !Number.isFinite(+d.target) ||
      +d.target < 5 ||
      +d.target > 180 ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time)
    ) {
      toast('Target 5–180 menit; isi jam valid.');
      return false;
    }
    st.target = Number(d.target);
    st.time = d.time;
    st.enabled = !!d.enabled;
  });
}

function handleDailyActions(a, id) {
  if (a === 'gt5-expand' || a === 'gt5-collapse') {
    document.querySelectorAll('.gt5-detail').forEach((el) => (el.open = a === 'gt5-expand'));
    return true;
  }
  if (a === 'daily-open') {
    stopwatch.selectedDay = today();
    go('daily');
    return true;
  }
  if (a === 'daily-date') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(id) && id <= today()) {
      stopwatch.selectedDay = id;
      render();
    }
    return true;
  }
  if (a === 'daily-start') {
    if (stopwatch.session) {
      stopwatch.selectedDay = today();
      go('daily');
      return true;
    }
    modal('Mulai sesi belajar', renderStartSessionFields(), (d) => {
      if (!d.title.trim()) {
        toast('Isi judul sesi.');
        return false;
      }
      startStopwatch(d.category, d.skill, d.title.trim());
    });
    return true;
  }
  if (a === 'daily-stop') {
    if (stopStopwatch()) dailyReflection(today());
    return true;
  }
  if (a === 'daily-add') {
    dailySessionModal(id);
    return true;
  }
  if (a === 'daily-session') {
    const [date, sid] = id.split('|');
    dailySessionModal(date, sid);
    return true;
  }
  if (a === 'daily-reflect') {
    dailyReflection(id);
    return true;
  }
  if (a === 'daily-settings') {
    dailySettings();
    return true;
  }
  if (a === 'daily-notify') {
    dailyAllowNotifications();
    return true;
  }
  if (a === 'daily-history') {
    practiceUI.practiceView = 'history';
    go('practice');
    return true;
  }
  return false;
}

function initDailyLog() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) adaptiveHide();
    else {
      adaptiveBack();
      dailyCheckReminder();
    }
  });
  document.addEventListener('freeze', () => pauseStudyTimer(false));
  window.addEventListener('pagehide', () => pauseStudyTimer(false));
  window.addEventListener('focus', () => {
    dailyCheckReminder();
    updateDailyIndicators();
  });
}

export { handleDailyActions, initDailyLog };
