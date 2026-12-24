import { stopwatch } from '../../models/core/runtime.js';
import { dailyClockText } from '../../models/daily/log.js';
import { updateDailyStats } from './log.js';
import { $ } from '../shared/dom.js';

function updateTimerBadge() {
  updateDailyStats();
  const chip = $('#gt-daily-active');
  if (chip && stopwatch.session) {
    chip.textContent =
      (stopwatch.session.paused ? '⏸ ' : '⏱ ') + dailyClockText(stopwatch.session.ms);
    chip.title = stopwatch.session.paused
      ? 'Timer dijeda · buka Daily Log'
      : 'Timer belajar aktif · buka Daily Log';
  }
  const status = $('#gt6-status');
  if (status)
    status.textContent = stopwatch.session
      ? stopwatch.session.paused
        ? 'Dijeda · lanjutkan saat siap'
        : 'Berjalan · tetap aktif saat pindah menu'
      : 'Belum dimulai';
  const pause = $('#gt6-toggle');
  if (pause && stopwatch.session) {
    pause.textContent = stopwatch.session.paused ? 'Lanjutkan' : 'Jeda';
  }
}

export { updateTimerBadge };
