import { studyUI, workspace } from '../core/runtime.js';
import { learningState } from '../learning/store.js';
import { BANK } from '../practice/bank.js';

const clips = [
  ...new Map(
    BANK.filter((s) => s.audio && typeof s.audio === 'string' && !s.recordings).map((s) => [
      s.audio,
      s,
    ]),
  ).values(),
].sort((a, b) => a.audio.length - b.audio.length);

const workshop = {
  id: 'workshop9',
  title: 'Workshop · perubahan jadwal',
  level: 'Easy',
  audio:
    "The workshop was originally scheduled for nine, but we've moved it to half past ten. Please bring your laptop and meet us outside the library.",
};

clips.unshift(workshop);

const playbackSpeed = () => Number(learningState().speed) || 1;

const isDict = () => workspace.tab === 'lab9' && studyUI.activePane === 3;

function selectedClip() {
  const s = clips.find((s) => s.id === studyUI.recordingId) || clips[0];
  studyUI.recordingId = s.id;
  return s;
}

export { clips, isDict, playbackSpeed, selectedClip, workshop };
