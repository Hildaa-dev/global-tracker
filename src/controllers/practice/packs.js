import { $ } from '../../views/shared/dom.js';
import { practiceSelection } from '../../models/core/runtime.js';
import { draftFor, getSet } from '../../models/practice/session.js';
import { toast } from '../../views/shared/ui.js';
import { save } from '../core/store.js';
import { shSpeak } from '../listening/dictation.js';
import { stopPracticeAudio } from '../listening/player.js';

function play(index) {
  const s = getSet(practiceSelection.activeSet),
    r = s?.recordings?.[index];
  if (!r) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Audio perangkat tidak tersedia. Gunakan sumber Listening resmi.');
    return;
  }
  const d = draftFor(practiceSelection.activeSet),
    id = practiceSelection.activeSet;
  stopPracticeAudio();
  const u = new SpeechSynthesisUtterance(r.audio);
  u.lang = 'en-GB';
  u.rate = s.level === 'Hard' ? 1 : 0.9;
  const v = window.speechSynthesis.getVoices().find((v) => v.lang === 'en-GB');
  if (v) u.voice = v;
  u.onstart = () => {
    if (id !== practiceSelection.activeSet) return;
    d.plays = Number(d.plays || 0) + 1;
    save(false);
    const e = $('#audio-status');
    if (e) e.textContent = 'Recording ' + (index + 1) + ' · diputar';
  };
  u.onend = () => {
    if (id !== practiceSelection.activeSet) return;
    const e = $('#audio-status');
    if (e) e.textContent = 'Recording ' + (index + 1) + ' · selesai';
  };
  u.onerror = () => {
    if (id === practiceSelection.activeSet)
      toast('Audio gagal diputar. Coba lagi atau gunakan sumber resmi.');
  };
  shSpeak(u, index);
}

function handleRecordingActions(a, id) {
  if (a === 'gt20-audio') {
    play(Number(id));
    return true;
  }
  return false;
}

export { handleRecordingActions };
