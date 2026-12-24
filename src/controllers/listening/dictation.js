import { player, studyUI } from '../../models/core/runtime.js';
import { learningState } from '../../models/learning/store.js';
import { isDict, playbackSpeed, workshop } from '../../models/listening/dictation.js';
import { preferredVoice } from '../../models/listening/playback.js';
import { setPlaybackStatus } from '../../views/listening/dictation.js';
import { practiceAction } from '../core/controller.js';
import { save } from '../core/store.js';
import { shClips, speakWithVoice, stopPracticeAudio } from './player.js';

function shSpeak(u, index) {
  if (isDict()) {
    let chosen = '';
    try {
      chosen = preferredVoice();
    } catch {}
    const natural = window.speechSynthesis
      ?.getVoices()
      .find((v) => /^en[-_]/i.test(v.lang) && /premium|enhanced|natural|neural/i.test(v.name));
    if (!chosen && natural)
      index =
        natural.lang.replace('_', '-') === 'en-US'
          ? 2
          : natural.lang.replace('_', '-') === 'en-AU'
            ? 1
            : 0;
    u.rate = playbackSpeed();
    u.onstart = () => setPlaybackStatus('Sedang diputar');
    u.onend = () => setPlaybackStatus('Selesai');
    u.onerror = (e) => {
      if (!['canceled', 'interrupted'].includes(e.error))
        setPlaybackStatus('Audio gagal. Pilih suara lain atau rekaman Workshop.');
    };
  }
  return speakWithVoice(u, index);
}

function playRecording() {
  stopPracticeAudio();
  if (studyUI.recordingId !== workshop.id) {
    window.speechSynthesis?.resume();
    practiceAction('g7audio', studyUI.recordingId);
    return;
  }
  const p = (player.audio = new Audio(shClips[learningState().take || 0]));
  p.preservesPitch = true;
  p.playbackRate = playbackSpeed();
  p.onended = () => setPlaybackStatus('Selesai');
  p.onplaying = () => setPlaybackStatus('Sedang diputar · ' + p.playbackRate + '×');
  p.play().catch(() => {
    if (player.audio === p) setPlaybackStatus('Gagal memutar. Coba suara lain.');
  });
}

function initListeningDictation() {
  document.addEventListener('change', (e) => {
    if (!isDict()) return;
    if (e.target.id === 'take9' || e.target.id === 'shVoice') {
      stopPracticeAudio();
      if (e.target.id === 'take9') {
        learningState().take = +e.target.value;
        save(false);
      }
      setPlaybackStatus('Suara diubah. Tekan Putar dari awal.');
    }
  });
}

export { initListeningDictation, playRecording, shSpeak };
