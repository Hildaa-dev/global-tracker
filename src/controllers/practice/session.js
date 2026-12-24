import { $ } from '../../views/shared/dom.js';
import { practiceSelection, practiceUI, workspace } from '../../models/core/runtime.js';
import {
  completeAttempt,
  updateFeedback,
  recordGrammarError,
} from '../../models/practice/attempts.js';
import { practiceState } from '../../models/practice/resources.js';
import { draftFor, getAttempt, getSet, rubricKeys } from '../../models/practice/session.js';
import {
  refreshPracticeCounter,
  renderAddErrorFromAttemptFields,
  renderCopyFeedbackFields,
  renderFeedbackModalFields,
} from '../../views/practice/session.js';
import { timerDisplay } from '../../views/practice/timer.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { shSpeak } from '../listening/dictation.js';
import { stopPracticeAudio } from '../listening/player.js';
import { studioAction } from './annotations.js';
import { pausePracticeTimer, resumePracticeTimer } from './timer.js';

function startPractice(id) {
  if (!getSet(id)) return;
  pausePracticeTimer();
  stopPracticeAudio();
  workspace.tab = 'practice';
  practiceSelection.activeSet = id;
  practiceUI.practiceView = 'test';
  draftFor(id);
  render();
  resumePracticeTimer();
  window.scrollTo({
    top: 0,
    behavior: 'instant',
  });
}

function playPractice() {
  const s = getSet(practiceSelection.activeSet),
    d = draftFor(practiceSelection.activeSet);
  if (!s?.audio) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Audio perangkat tidak tersedia. Buka referensi Listening resmi.');
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(s.audio);
  u.lang = 'en-GB';
  u.rate = s.level === 'Hard' ? 1 : 0.9;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang === 'en-GB');
  if (voice) u.voice = voice;
  u.onstart = () => {
    d.plays++;
    save(false);
    const e = $('#audio-status');
    if (e) e.textContent = d.plays + ' kali diputar · sedang diputar';
  };
  u.onend = () => {
    const e = $('#audio-status');
    if (e) e.textContent = d.plays + ' kali diputar · selesai';
  };
  u.onerror = () => toast('Audio tidak dapat diputar. Coba suara perangkat atau referensi resmi.');
  shSpeak(u, 0);
}

function submitPractice(id) {
  const s = getSet(id),
    d = practiceState().drafts[id];
  if (!s || !d) return;
  const count = s.questions ? Object.values(d.answers).filter((x) => String(x).trim()).length : 0;
  if (
    s.questions &&
    count < s.questions.length &&
    !confirm(
      'Masih ada ' +
        (s.questions.length - count) +
        ' soal kosong. Jawaban kosong dihitung salah. Kumpulkan?',
    )
  )
    return;
  if (!s.questions && !d.text.trim() && !d.checks.some(Boolean)) {
    toast('Isi respons atau checklist review setelah latihan.');
    return;
  }
  pausePracticeTimer();
  stopPracticeAudio();
  const attempt = completeAttempt(s);
  if (!attempt) return;
  save();
  practiceSelection.activeAttempt = attempt.id;
  practiceUI.practiceView = 'result';
  render();
  window.scrollTo({
    top: 0,
    behavior: 'instant',
  });
}

function feedbackModal(id) {
  const a = getAttempt(id),
    s = a && getSet(a.set);
  if (!a || !s) return;
  const keys = rubricKeys(s);
  modal('Catat feedback ' + s.skill, renderFeedbackModalFields(a, keys), (d) => {
    updateFeedback(a, s, d);
  });
}

async function copyFeedback(id) {
  const a = getAttempt(id),
    s = a && getSet(a.set);
  if (!a || !s) return;
  const prompt =
    'Act as an IELTS Academic practice coach. Give evidence-based feedback in Indonesian, correct my English, identify recurring errors, recommend targeted drills and rewrite examples. Use official IELTS ' +
    s.skill +
    ' criteria (' +
    rubricKeys(s).join(', ') +
    '). If you provide estimated bands, label them unofficial. If evidence is insufficient, say so; do not score pronunciation without audio.\n\nTask:\n' +
    (s.prompt || s.parts.map((p) => p.join(': ')).join('\n')) +
    (s.table ? '\nData: ' + JSON.stringify(s.table) : '') +
    '\n\nMy response:\n' +
    a.text +
    '\n\nPlease return a concise rubric table, strengths, weaknesses and next steps.';
  try {
    await navigator.clipboard.writeText(prompt);
    toast('Prompt feedback disalin. Tempel ke ChatGPT atau kirim ke tutor.');
  } catch {
    modal('Salin prompt feedback', renderCopyFeedbackFields(prompt), () => true, {
      submit: 'Selesai',
    });
  }
}

function addErrorFromAttempt(id) {
  const [aid, idx] = id.split('|'),
    a = getAttempt(aid),
    s = a && getSet(a.set),
    q = s?.questions?.[Number(idx)];
  if (!q) return;
  modal('Simpan grammar error', renderAddErrorFromAttemptFields(q, a, idx), (d) => {
    recordGrammarError(q.topic, d);
  });
}

function handlePracticeActions(a, id) {
  if (studioAction(a)) return true;
  switch (a) {
    case 'gopractice':
      practiceUI.practiceView = 'bank';
      go('practice');
      break;
    case 'goresources':
      go('resources');
      break;
    case 'pview':
      stopPracticeAudio();
      practiceUI.practiceView = id;
      practiceSelection.activeSet = null;
      go('practice');
      break;
    case 'pstart':
      startPractice(id);
      break;
    case 'ptoggle':
      if (practiceUI.practiceTimerSession) {
        pausePracticeTimer();
        stopPracticeAudio();
      } else resumePracticeTimer();
      break;
    case 'ptimerreset':
      if (
        practiceSelection.activeSet &&
        confirm('Reset waktu ke durasi awal? Jawaban tetap tersimpan.')
      ) {
        pausePracticeTimer();
        const d = draftFor(practiceSelection.activeSet);
        d.activeMs = 0;
        delete d.timerMigrated;
        save(false);
        timerDisplay();
      }
      break;
    case 'paudio':
      playPractice();
      break;
    case 'pstop':
      stopPracticeAudio();
      break;
    case 'psubmit':
      submitPractice(id);
      break;
    case 'presult':
      practiceSelection.activeAttempt = id;
      practiceUI.practiceView = 'result';
      go('practice');
      break;
    case 'pfeedback':
      feedbackModal(id);
      break;
    case 'pcopy':
      copyFeedback(id);
      break;
    case 'padd-error':
      addErrorFromAttempt(id);
      break;
    case 'ressave': {
      const i = Number(id),
        p = practiceState();
      if (p.saved.includes(i)) p.saved = p.saved.filter((x) => x !== i);
      else p.saved.push(i);
      save();
      render();
      break;
    }
    case 'resjump':
      practiceSelection.resourceSkill = id;
      practiceSelection.resourceType = 'Semua';
      render();
      break;
    default:
      return false;
  }
  return true;
}

function practiceChange(e) {
  const d = e.target.dataset,
    el = e.target;
  if (d.pfilter) {
    if (d.pfilter === 'skill') practiceUI.practiceSkill = el.value;
    else practiceSelection.practiceLevel = el.value;
    render();
    return true;
  }
  if (d.rfilter) {
    if (d.rfilter === 'type') practiceSelection.resourceType = el.value;
    else practiceSelection.resourceSkill = el.value;
    render();
    return true;
  }
  if (d.pcheck !== undefined && practiceSelection.activeSet) {
    draftFor(practiceSelection.activeSet).checks[Number(d.pcheck)] = el.checked;
    save(false);
    return true;
  }
  if (d.answer !== undefined && practiceSelection.activeSet) {
    draftFor(practiceSelection.activeSet).answers[d.answer] = el.value;
    save(false);
    refreshPracticeCounter();
    return true;
  }
  return false;
}

function practiceInput(e) {
  const d = e.target.dataset;
  if (!practiceSelection.activeSet) return false;
  if (d.ptext !== undefined) {
    draftFor(practiceSelection.activeSet).text = e.target.value;
    save(false);
    refreshPracticeCounter();
    return true;
  }
  if (d.answer !== undefined) {
    draftFor(practiceSelection.activeSet).answers[d.answer] = e.target.value;
    save(false);
    refreshPracticeCounter();
    return true;
  }
  return false;
}

export { handlePracticeActions, practiceChange, practiceInput, startPractice };
