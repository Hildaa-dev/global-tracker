import { recordingIndex } from '../../models/listening/recordings.js';
import { action } from '../shared/ui.js';

export function questionAudio(set, number) {
  if (!set.audio) return '';
  const index = recordingIndex(set, number);
  const clip = set.recordings?.[index];
  const label = clip ? 'Soal ' + clip.start + '–' + clip.end : 'Semua soal';
  const play = clip
    ? action('▶ Putar', 'gt20-audio', 'secondary', String(index))
    : action('▶ Putar', 'paudio');
  return `<div class="question-audio" role="group" aria-label="Audio soal ${number}" data-recording="${index}">
    ${play}${action('Stop', 'pstop')}<small>${label}</small>
  </div>`;
}

export function showPlayback(index, message) {
  for (const group of document.querySelectorAll('.question-audio')) {
    const active = Number(group.dataset.recording) === index;
    group.classList.toggle('is-playing', active);
    group.querySelector('button').textContent = active ? '↻ Ulang' : '▶ Putar';
  }
  const status = document.getElementById('audio-status');
  if (status) status.textContent = message;
}
