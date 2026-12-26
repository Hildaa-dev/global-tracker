import { practiceSelection } from '../../models/core/runtime.js';
import { getSet, draftFor } from '../../models/practice/session.js';
import { showPlayback } from '../../views/listening/questionAudio.js';
import { toast } from '../../views/shared/ui.js';
import { save } from '../core/store.js';
import { shSpeak } from '../listening/dictation.js';
import { stopPracticeAudio } from '../listening/player.js';

let generation = 0;
export function stopRecording() {
  generation++;
  stopPracticeAudio();
  showPlayback(null, 'Audio dihentikan');
}

export function playRecordingForSet(index = -1) {
  const id = practiceSelection.activeSet;
  const set = getSet(id);
  const text = index === -1 ? set?.audio : set?.recordings?.[index]?.audio;
  if (!text) return;
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    toast('Suara perangkat tidak tersedia. Coba browser lain.');
    return;
  }
  stopRecording();
  const token = generation;
  const current = () => token === generation && practiceSelection.activeSet === id;
  const draft = draftFor(id);
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = set.level === 'Hard' ? 1 : 0.9;
  const label = index === -1 ? 'Audio' : 'Rekaman ' + (index + 1);
  showPlayback(index, label + ' · menyiapkan');
  u.onstart = () => {
    if (!current()) return;
    draft.plays = Number(draft.plays || 0) + 1;
    save(false);
    showPlayback(index, label + ' · diputar');
  };
  u.onend = () => {
    if (current()) showPlayback(null, label + ' · selesai');
  };
  u.onerror = (e) => {
    if (!current()) return;
    showPlayback(null, 'Audio berhenti');
    if (!['canceled', 'interrupted'].includes(e.error))
      toast('Audio gagal diputar. Pilih suara lain.');
  };
  shSpeak(u, Math.max(0, index));
}

export function handleRecordingActions(action, id) {
  if (action !== 'gt20-audio') return false;
  playRecordingForSet(Number(id));
  return true;
}
