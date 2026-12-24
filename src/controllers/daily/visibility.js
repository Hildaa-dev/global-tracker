import { modal } from '../core/forms.js';
import { checkpoint, pauseStudyTimer, resumeStudyTimer } from './timer.js';
import { stopwatch } from '../../models/core/runtime.js';
import { dailyRecord } from '../../models/daily/log.js';
import { dateKey } from '../../models/shared/date.js';
import { uid } from '../../models/shared/values.js';
import { renderAdaptiveBackFields, updateDailyIndicators } from '../../views/daily/visibility.js';
import { timerDisplay } from '../../views/practice/timer.js';
import { $, dialog } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';

let adaptiveLink = null,
  adaptiveAway = null;

function adaptiveBack() {
  if (document.hidden) return;
  updateDailyIndicators();
  timerDisplay();
  if (!adaptiveAway) return;
  const a = adaptiveAway;
  adaptiveAway = null;
  if (!stopwatch.session || a.id !== stopwatch.session.meta.id) return;
  const secs = Math.max(0, Math.floor((Date.now() - a.start) / 1000));
  const prior = dialog.open
    ? {
        html: $('#modalBody').innerHTML,
        title: $('#modalTitle').textContent,
      }
    : null;
  if (prior) dialog.close();
  modal(
    'Belajar di ' + a.host,
    renderAdaptiveBackFields(secs),
    (d) => {
      const n = Number(d.mins) * 60 + Number(d.secs);
      if (
        !Number.isInteger(n) ||
        n < 0 ||
        n > secs ||
        +d.mins < 0 ||
        +d.secs < 0 ||
        +d.secs >= 60
      ) {
        toast('Periksa menit dan detik sesuai durasi yang tersedia.');
        return false;
      }
      if (!stopwatch.session || stopwatch.session.meta.id !== a.id) return;
      const meta = {
        ...a.meta,
        id: a.id + '-ref-' + uid(),
        source: 'stopwatch',
        title: 'Referensi · ' + a.host,
      };
      for (let start = a.start, end = start + n * 1000; start < end; ) {
        const date = new Date(start),
          next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime(),
          to = Math.min(end, next);
        dailyRecord(dateKey(date), meta, to - start);
        start = to;
      }
      stopwatch.session.ms += n * 1000;
      checkpoint();
      resumeStudyTimer();
    },
    {
      submit: 'Simpan & lanjutkan',
    },
  );
  $('#cancelModal').textContent = 'Lewati & tetap jeda';
  if (prior && prior.html.includes('g7studied'))
    setTimeout(
      () =>
        dialog.addEventListener(
          'close',
          () => {
            if (dialog.open) return;
            modal(prior.title, prior.html, () => {});
            $('#submitModal').hidden = true;
            $('#cancelModal').textContent = 'Tutup';
          },
          {
            once: true,
          },
        ),
      0,
    );
}

function adaptiveHide() {
  if (
    adaptiveLink &&
    stopwatch.session &&
    !stopwatch.session.paused &&
    Date.now() - adaptiveLink.start < 3000
  )
    adaptiveAway = {
      ...adaptiveLink,
      start: Date.now(),
    };
  adaptiveLink = null;
  pauseStudyTimer(false);
}

function initDailyVisibility() {
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest('a[href]');
      adaptiveLink = null;
      if (
        !link ||
        !stopwatch.session ||
        stopwatch.session.paused ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const u = new URL(link.href, location.href);
      if (!/^https?:$/.test(u.protocol) || u.origin === location.origin) return;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      adaptiveLink = {
        host: u.hostname,
        start: Date.now(),
        id: stopwatch.session.meta.id,
        meta: stopwatch.session.segment || stopwatch.session.meta,
      };
    },
    true,
  );
  window.addEventListener('pageshow', adaptiveBack);
  window.addEventListener('focus', adaptiveBack);
  window.addEventListener('pagehide', () => {
    adaptiveAway = adaptiveLink = null;
  });
}

export { adaptiveAway, adaptiveBack, adaptiveHide, adaptiveLink, initDailyVisibility };
