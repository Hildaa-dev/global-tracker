import { source } from '../../models/practice/explanations.js';
import { practiceUI } from '../../models/core/runtime.js';
import { nextReviewDate } from '../../models/learning/schedule.js';
import {
  adaptivePool,
  adaptiveSignature,
  adaptiveStore,
  adaptiveTopic,
  indexAdaptiveQuestions,
  skillProgress,
} from '../../models/practice/adaptive.js';
import { practiceState } from '../../models/practice/resources.js';
import { isCorrect } from '../../models/practice/scoring.js';
import { getSet } from '../../models/practice/session.js';
import { shift, today } from '../../models/shared/date.js';
import {
  renderAdaptiveQuizContent,
  renderAdaptiveReview,
  renderAdaptiveQuizFields,
  renderAdaptiveResults,
} from '../../views/practice/adaptive.js';
import { $, dialog } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { pauseStudyTimer } from '../daily/timer.js';
import { adaptiveAway, adaptiveHide, adaptiveLink } from '../daily/visibility.js';
import { shSpeak } from '../listening/dictation.js';
import { stopPracticeAudio } from '../listening/player.js';
import { lessonModal } from './lessons.js';
import { leavePracticeForeground } from './timer.js';

function adaptiveQuiz(r) {
  const pool = adaptivePool.get(r.k) || [],
    seen = new Set(r.seen);
  for (const id of Object.keys(practiceState().drafts)) {
    const set = getSet(id);
    if (set?.questions) for (const q of set.questions) seen.add(adaptiveSignature(set, q));
  }
  for (const t of Object.values(adaptiveStore().topics))
    for (const z of t.runs) for (const sig of z.used) seen.add(sig);
  const fresh = [],
    repeat = [],
    unique = new Set();
  for (const x of pool) {
    if (unique.has(x.sig)) continue;
    unique.add(x.sig);
    (seen.has(x.sig) ? repeat : fresh).push(x);
  }
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const mix = r.t.step === 4 && r.due,
    limit = mix ? 4 : 5;
  const qs = shuffle(fresh).slice(0, limit);
  const n = qs.length;
  qs.push(...shuffle(repeat).slice(0, limit - n));
  if (!qs.length) return toast('Belum ada soal untuk level ini.');
  const count = qs.length;
  if (mix) {
    const other = [...adaptivePool].find(
      ([k, v]) => k !== r.k && v[0].s.skill === r.s.skill && v[0].s.level === r.s.level,
    );
    if (other) qs.push(other[1][0]);
  }
  const body = renderAdaptiveQuizContent(qs);
  modal(
    r.title + ' · ' + r.s.level,
    renderAdaptiveQuizFields(n, count, qs, body),
    (d) => {
      if (qs.some((_, i) => !String(d['v' + i] || '').trim())) {
        toast('Lengkapi semua jawaban dulu.');
        return false;
      }
      const ok = qs.map(({ q }, i) => isCorrect(q, d['v' + i])),
        hits = ok.slice(0, n).filter(Boolean).length,
        total = ok.slice(0, count).filter(Boolean).length,
        t = adaptiveTopic(r);
      const date = today(),
        eligible = !t.start || t.due <= date,
        step = t.step || 0;
      const run = {
        date,
        time: Date.now(),
        hits,
        n,
        total,
        count,
        used: qs.map((x) => x.sig),
        retention: !!(t.start && eligible && step >= 3 && date >= shift(t.start, 7)),
        answers: qs.map((x, i) => [x.s.id, x.i, d['v' + i], ok[i]]),
      };
      t.runs.push(run);
      if (!t.start) {
        t.start = date;
        t.step = 0;
      }
      if (eligible || total / count < 0.8) {
        if (total / count < 0.8) {
          t.step = 1;
          t.start = date;
          t.due = shift(date, 1);
        } else {
          t.step = step + 1;
          t.due = nextReviewDate(t.start, t.step, date);
        }
      }
      const day = (adaptiveStore().days[date] ??= {
        done: {},
      });
      day.done['test' + encodeURIComponent(r.k)] = true;
      stopPracticeAudio();
      const result = skillProgress().find((x) => x.k === r.k);
      const review = renderAdaptiveReview(qs, ok, d);
      setTimeout(() => {
        modal(
          'Hasil tes ulang',
          renderAdaptiveResults(total, count, n, hits, result, review),
          () => {},
        );
        $('#submitModal').hidden = true;
        $('#cancelModal').textContent = 'Tutup';
      }, 0);
    },
    {
      submit: 'Cek jawaban',
    },
  );
}

function handleAdaptiveActions(a, id) {
  if (!a.startsWith('g7')) return false;
  if (a === 'g7stop') {
    stopPracticeAudio();
    return true;
  }
  if (a === 'g7clip' || a === 'g7audio') {
    const [setId, index] = a === 'g7clip' ? JSON.parse(id) : [id];
    const s = getSet(setId);
    const q = s?.questions?.[index];
    const text = q ? source(s, q).audio : s?.audio;
    if (!text || !window.speechSynthesis) {
      toast('Audio tidak tersedia di perangkat ini.');
      return true;
    }
    stopPracticeAudio();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    shSpeak(u, 0);
    return true;
  }
  const st = adaptiveStore(),
    day = (st.days[today()] ??= {
      done: {},
    });
  if (a === 'g7mode') {
    day.mode = st.mode = Number(id);
    save(false);
    render();
    return true;
  }
  if (a === 'g7done') {
    day.done[id] = !day.done[id];
    save(false);
    render();
    return true;
  }
  if (a === 'g7skill') {
    practiceUI.practiceSkill = id;
    practiceUI.practiceView = 'bank';
    practiceUI.pageIndex = 0;
    go('practice');
    return true;
  }
  const r = skillProgress().find((x) => x.k === decodeURIComponent(id));
  if (!r) {
    toast('Kerjakan tes diagnostik dulu.');
    return true;
  }
  if (dialog.open) dialog.close();
  if (a === 'g7learn') lessonModal(r.title, r.s, r.q);
  if (a === 'g7test') adaptiveQuiz(r);
  if (a === 'g7studied') {
    const t = adaptiveTopic(r);
    if (!t.start || !t.due) {
      t.start = t.due = today();
      t.step = 0;
    }
    day.done['learn' + id] = true;
    save(false);
    render();
    adaptiveQuiz(r);
  }
  return true;
}

function initPracticeAdaptive() {
  indexAdaptiveQuestions();
  window.addEventListener('blur', () => {
    if (document.hidden) return;
    if (adaptiveLink) {
      adaptiveHide();
      return;
    }
    setTimeout(() => {
      if (!document.hidden && !document.hasFocus() && !adaptiveAway) {
        pauseStudyTimer(false);
        leavePracticeForeground();
      }
    }, 600);
  });
}

export { handleAdaptiveActions, initPracticeAdaptive };
