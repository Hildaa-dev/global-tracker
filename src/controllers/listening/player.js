import { player } from '../../models/core/runtime.js';
import { preferredVoice } from '../../models/listening/playback.js';
import sample1 from '../../../public/audio/workshop-1.mp3';
import sample2 from '../../../public/audio/workshop-2.mp3';
import sample3 from '../../../public/audio/workshop-3.mp3';

function shStop() {
  if (player.audio) {
    player.audio.pause();
    player.audio = null;
  }
}

function stopPracticeAudio() {
  shStop();
  stopSpeech();
}

function speakWithVoice(u, index) {
  const vs = (window.speechSynthesis?.getVoices() || []).filter((v) => /^en[-_]/i.test(v.lang));
  let choice = '';
  try {
    choice = preferredVoice();
  } catch {}
  const lang = ['en-GB', 'en-AU', 'en-US'][index % 3];
  const v =
    vs.find((v) => v.voiceURI === choice) ||
    vs
      .filter((v) => v.lang.replace('_', '-') === lang)
      .sort(
        (a, b) =>
          Number(/premium|enhanced|natural|neural/i.test(b.name)) -
          Number(/premium|enhanced|natural|neural/i.test(a.name)),
      )[0] ||
    vs[0];
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  }
  window.speechSynthesis.speak(u);
}

const shClips = [sample1, sample2, sample3];

function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export { shClips, shStop, speakWithVoice, stopPracticeAudio };
