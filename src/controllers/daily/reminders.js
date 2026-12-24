import { stopwatch, workspace } from '../../models/core/runtime.js';
import { dailyActive, dailyHint, dailyStore } from '../../models/daily/log.js';
import { today } from '../../models/shared/date.js';
import { updateDailyIndicators } from '../../views/daily/visibility.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';

function dailyCheckReminder() {
  if (typeof workspace.state === 'undefined' || document.hidden) return;
  const st = dailyStore().settings,
    date = today(),
    now = new Date(),
    [h, m] = st.time.split(':').map(Number);
  if (
    !st.enabled ||
    dailyActive(date) ||
    now.getHours() * 60 + now.getMinutes() < h * 60 + m ||
    st.reminded === date
  )
    return;
  const hint = dailyHint();
  st.reminded = date;
  save(false);
  toast('Daily check-in: ' + hint.text);
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      const notice = new Notification('Global Track · daily check-in', {
        body: hint.text,
        tag: 'global-track-' + date,
      });
      notice.onclick = () => {
        window.focus();
        stopwatch.selectedDay = today();
        go('daily');
        notice.close();
      };
    } catch {}
  }
}

function startReminders() {
  updateDailyIndicators();
  dailyCheckReminder();
  setInterval(dailyCheckReminder, 60000);
}

async function dailyAllowNotifications() {
  if (typeof Notification === 'undefined') {
    toast('Browser ini belum mendukung notifikasi sistem. Reminder dalam website tetap aktif.');
    return;
  }
  try {
    const p = await Notification.requestPermission();
    toast(p === 'granted' ? 'Notifikasi diizinkan' : 'Izin notifikasi belum diberikan');
    dailyCheckReminder();
    if (workspace.tab === 'daily') render();
  } catch {
    toast('Tidak bisa meminta izin notifikasi di browser ini.');
  }
}

export { dailyAllowNotifications, dailyCheckReminder, startReminders };
