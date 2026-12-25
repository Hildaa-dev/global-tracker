import { warmTranscript } from '../../models/listening/transcripts.js';
import {
  player,
  practiceSelection,
  practiceUI,
  stopwatch,
  studyUI,
  workspace,
} from '../../models/core/runtime.js';
import { learningState, savedWords } from '../../models/learning/store.js';
import { compareTranscript, tokenize } from '../../models/listening/compare.js';
import { clips } from '../../models/listening/dictation.js';
import { getAttempt, getSet } from '../../models/practice/session.js';
import { today } from '../../models/shared/date.js';
import { starterWords } from '../../models/vocabulary/catalog.js';
import { sentenceDraft } from '../../models/writing/challenge.js';
import { filterSavedWords } from '../../views/learning/shell.js';
import { setPlaybackStatus } from '../../views/listening/dictation.js';
import { $, app, dialog } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';
import { sentenceHint } from '../../views/writing/challenge.js';
import { sentenceFeedback } from '../../views/writing/feedback.js';
import { render } from '../core/controller.js';
import { go } from '../core/router.js';
import { save } from '../core/store.js';
import { flushTimer } from '../daily/timer.js';
import { playRecording } from '../listening/dictation.js';
import { stopPracticeAudio } from '../listening/player.js';
import { cardAction } from '../vocabulary/actions.js';
import { editWord } from '../vocabulary/collection.js';

function initLearningEvents() {
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection(),
      t = sel?.toString().trim(),
      ok =
        workspace.tab === 'practice' &&
        !dialog.open &&
        t &&
        t.length <= 100 &&
        app.contains(sel.anchorNode) &&
        app.contains(sel.focusNode);
    if (ok) studyUI.selectionText = t;
    $('#nCapture').hidden = !ok;
  });
  $('#nCapture').addEventListener('pointerdown', (e) => e.preventDefault());
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'nineSearch') {
      studyUI.collectionFilter = el.value;
      filterSavedWords();
    }
    if (el.id === 'nText') {
      learningState().drafts[studyUI.recordingId] = el.value;
      $('#nResult').innerHTML = '';
      save(false);
    }
    if (el.dataset.line !== undefined) {
      const d = sentenceDraft();
      d.lines[+el.dataset.line] = el.value;
      $('#nHint').textContent = sentenceHint(d);
      for (let i = 0; i < 3; i++) $('#coach' + i).innerHTML = sentenceFeedback(d, i);
      save(false);
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'nClip') {
      stopPracticeAudio();
      studyUI.recordingId = e.target.value;
      render();
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nine]');
    if (!b) return;
    const a = b.dataset.nine,
      id = b.dataset.key,
      w = savedWords().find((x) => x.id === id);
    if (cardAction(a, id)) return;
    if (a === 'page' || a === 'use') {
      if (stopwatch.session && !stopwatch.session.paused) flushTimer();
      if (a === 'use') {
        sentenceDraft().term = w.term;
        save(false);
      }
      studyUI.showAnswer = false;
      studyUI.activePane = a === 'use' ? 4 : +id;
      studyUI.revealedWordId = false;
      go('lab9');
      return;
    }
    if (a === 'capture') {
      const s =
        practiceUI.practiceView === 'result'
          ? getSet(getAttempt(practiceSelection.activeAttempt)?.set)
          : practiceUI.practiceView === 'test'
            ? getSet(practiceSelection.activeSet)
            : null;
      $('#nCapture').hidden = true;
      return editWord(null, studyUI.selectionText, s?.title || 'Latihan IELTS');
    }
    if (a === 'seed') {
      const [term, meaning, example] = starterWords[+id];
      editWord(null, term, 'Paket awal');
      $('#modalBody [name=meaning]').value = meaning;
      $('#modalBody [name=example]').value = example;
      return;
    }
    if (a === 'add' || a === 'edit' || a === 'from')
      return editWord(
        w,
        a === 'from' ? id : '',
        a === 'from' ? 'Dikte · ' + clips.find((x) => x.id === studyUI.recordingId).title : '',
      );
    if (a === 'filter') studyUI.skillFilter = id;
    if (a === 'flip') studyUI.revealedWordId = id;
    if (a === 'speed') {
      learningState().speed = Number(id);
      save(false);
      document
        .querySelectorAll('[data-nine="speed"]')
        .forEach((x) => (x.className = x.dataset.key === id ? 'primary' : 'secondary'));
      if (player.audio) {
        player.audio.playbackRate = +id;
        setPlaybackStatus('Kecepatan · ' + id + '×');
      } else {
        const playing = window.speechSynthesis?.speaking;
        if (playing) playRecording();
        else setPlaybackStatus('Kecepatan · ' + id + '×');
      }
      return;
    }
    if (a === 'play9') return playRecording();
    if (a === 'stop') {
      stopPracticeAudio();
      setPlaybackStatus('Dihentikan');
      return;
    }
    if (a === 'pause' || a === 'resume') {
      if (player.audio) {
        if (a === 'pause') player.audio.pause();
        else player.audio.play().catch(() => setPlaybackStatus('Tekan Putar dari awal.'));
      } else if (window.speechSynthesis?.speaking) window.speechSynthesis[a]();
      else return setPlaybackStatus('Tekan Putar dari awal dulu.');
      setPlaybackStatus(a === 'pause' ? 'Dijeda' : 'Dilanjutkan');
      return;
    }
    if (a === 'check') {
      const s = clips.find((x) => x.id === studyUI.recordingId),
        text = $('#nText').value;
      if (!tokenize(text).length) return toast('Ketik dulu yang lo dengar.');
      warmTranscript(s.id);
      const { hits, n } = compareTranscript(s.audio, text);
      learningState().drafts[studyUI.recordingId] = text;
      if (
        !learningState().dict.some(
          (z) => z.id === studyUI.recordingId && z.text === text && z.date === today(),
        )
      )
        learningState().dict.unshift({
          id: studyUI.recordingId,
          text,
          hits,
          n,
          date: today(),
          title: s.title,
        });
      stopPracticeAudio();
    }
    if (a === 'clear') {
      if (
        learningState().drafts[studyUI.recordingId] &&
        !learningState().dict.some(
          (z) =>
            z.id === studyUI.recordingId && z.text === learningState().drafts[studyUI.recordingId],
        ) &&
        !confirm('Hapus draf yang belum diperiksa?')
      )
        return;
      learningState().drafts[studyUI.recordingId] = '';
      stopPracticeAudio();
    }
    if (a === 'finish') {
      const d = sentenceDraft();
      if (d.lines.some((x) => !x.trim())) return toast('Lengkapi tiga kalimat dulu.');
      if (
        JSON.stringify(d.versions[0]?.lines) === JSON.stringify(d.lines) &&
        d.versions[0]?.term === d.term
      )
        return toast('Versi ini sudah tersimpan.');
      d.versions.unshift({
        term: d.term,
        lines: [...d.lines],
        feedbackVersion: 1,
      });
      toast('Versi tersimpan di arsip.');
    }
    save(false);
    render();
  });
}

export { initLearningEvents };
