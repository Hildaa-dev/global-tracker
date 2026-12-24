import { stopwatch } from '../../models/core/runtime.js';
import { dailyClockText, dailyDuration } from '../../models/daily/log.js';
import { updateTimerBadge } from './timer.js';
import { $ } from '../shared/dom.js';
import { field } from '../shared/ui.js';

function updateDailyIndicators() {
  updateTimerBadge();
  const b = $('#gt-daily-active');
  if (b) {
    b.dataset.action = stopwatch.session?.paused ? 'g7continue' : 'daily-open';
    if (stopwatch.session?.paused) {
      b.textContent = 'Lanjutkan · ' + dailyClockText(stopwatch.session.ms);
      b.title = 'Lanjutkan sesi belajar';
    }
  }
}

function renderAdaptiveBackFields(secs) {
  return (
    '<p>Lo membuka referensi selama ' +
    dailyDuration(secs * 1000) +
    '. Sesuaikan dengan waktu belajar aktif. Isi 0 untuk melewati.</p><div class="form-stack">' +
    field('Menit', 'mins', Math.floor(secs / 60), '', 'number') +
    field('Detik', 'secs', secs % 60, '', 'number') +
    '</div>'
  );
}

export { renderAdaptiveBackFields, updateDailyIndicators };
