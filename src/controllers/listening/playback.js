import { $ } from '../../views/shared/dom.js';
import { player } from '../../models/core/runtime.js';
import { storePreference } from '../../models/core/store.js';
import { shVoices } from '../../models/listening/playback.js';
import { shOptions } from '../../views/listening/playback.js';
import { toast } from '../../views/shared/ui.js';
import { go } from '../core/router.js';
import { shSpeak } from './dictation.js';
import { shClips, shStop, stopPracticeAudio } from './player.js';

function handleAudioActions(a, id) {
  if (a === 'sh-career') {
    go('career');
    return true;
  }
  if (a === 'sh-stop') {
    shStop();
    const el = $('#shAudioStatus');
    if (el) el.textContent = 'Dihentikan';
    return true;
  }
  if (a === 'sh-clip') {
    stopPracticeAudio();
    const el = $('#shAudioStatus'),
      clip = (player.audio = new Audio(shClips[+id]));
    el.textContent = shVoices[+id] + ' · diputar';
    clip.onended = () => (el.textContent = 'Selesai');
    clip.play().catch(() => {
      if (clip === player.audio) el.textContent = 'Pemutaran gagal. Coba lagi.';
    });
    return true;
  }
  if (a === 'sh-preview') {
    stopPracticeAudio();
    if (!window.speechSynthesis) {
      toast('Suara perangkat tidak tersedia');
      return true;
    }
    shSpeak(new SpeechSynthesisUtterance('The afternoon class begins at half past two.'), 0);
    return true;
  }
  return false;
}

function initListeningPlayback() {
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
    const el = $('#shVoice');
    if (el) el.innerHTML = shOptions();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'shVoice')
      try {
        storePreference('shVoice8', e.target.value);
      } catch {
        toast('Preferensi suara tidak tersimpan.');
      }
  });
}

export { handleAudioActions, initListeningPlayback };
