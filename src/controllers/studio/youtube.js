import { lab } from '../../models/studio/lab.js';
import {
  playlist,
  openLesson,
  catalog,
  completedVideo,
  clipNote,
  activeCue,
  guidedCues,
  importCues,
  selectCue,
  resultText,
  addVideo,
  allVideos,
  clipKey,
  clipRange,
  completeClip,
  embedURL,
  gradeClip,
  parseRange,
  selectedVideo,
  updateNote,
  youtubeState,
} from '../../models/studio/youtube.js';
import { warmTranscript } from '../../models/listening/transcripts.js';
import { render } from '../core/controller.js';
import { save } from '../core/store.js';
import { $ } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';

function persist() {
  if (!save(false)) toast('Penyimpanan penuh atau tidak tersedia. Ekspor cadangan data.');
}
export function initYouTube() {
  let debounce;
  function showResult(details = false) {
    clearTimeout(debounce);
    if (!$('#ytResult')) return;
    const graded = gradeClip();
    const script = $('#ytScript');
    if (script) script.hidden = !details || !graded || clipNote().reference !== activeCue()?.en;
    if (graded && activeCue()) warmTranscript(selectedVideo().id);
    $('#ytResult').textContent = resultText(undefined, details);
    persist();
  }
  document.addEventListener('input', (event) => {
    const field = { ytAnswer: 'answer', ytReference: 'reference', ytNotes: 'notes' }[
      event.target.id
    ];
    if (!field) return;
    if (!updateNote(field, event.target.value))
      return toast('Batas catatan YouTube tercapai. Simpan backup.');
    persist();
    if (field !== 'notes') {
      if ($('#ytScript')) $('#ytScript').hidden = true;
      clearTimeout(debounce);
      const key = clipKey();
      debounce = setTimeout(() => {
        if (clipKey() === key) showResult();
      }, 250);
    }
  });
  document.addEventListener('change', async (event) => {
    if (event.target.id === 'ytCueFile') {
      const file = event.target.files[0],
        id = selectedVideo().id;
      if (!file || file.size > 1000000) return toast('Pilih SRT/VTT maksimal 1 MB.');
      try {
        const raw = await file.text();
        if (selectedVideo().id !== id || !$('#ytPlayer')) return;
        if (!importCues(raw)) return toast('Tidak ada segmen valid atau batas subtitle tercapai.');
        persist();
        render();
      } catch {
        toast('Subtitle tidak dapat dibaca.');
      }
      return;
    }
    if (event.target.id === 'ytCue' && event.target.value !== '') {
      if (!selectCue(Number(event.target.value)))
        return toast(
          'Segmen tidak tersedia atau rentang sudah punya acuan berbeda. Cek teks acuan manual.',
        );
      persist();
      render();
      return;
    }
    if (event.target.id !== 'ytSelect' || !allVideos().some((v) => v.id === event.target.value))
      return;
    if (!openLesson(event.target.value)) youtubeState().selected = event.target.value;
    warmTranscript(event.target.value);
    persist();
    render();
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-youtube]');
    if (!button) return;
    const action = button.dataset.youtube,
      value = button.dataset.value,
      state = youtubeState();
    switch (action) {
      case 'level': {
        const list = playlist(value);
        if (!list.length) return;
        openLesson((list.find((v) => !completedVideo(v.id)) || list[0]).id);
        break;
      }
      case 'lesson':
        if (!openLesson(value)) return;
        break;
      case 'free':
        state.selected = catalog[0].id;
        break;
      case 'guided':
        state.selected = allVideos().find((v) => guidedCues(v.id).length).id;
        state.ranges[state.selected] = { start: guidedCues()[0].start, end: guidedCues()[0].end };
        break;
      case 'full':
        state.ranges[selectedVideo().id] = { start: 0, end: null };
        break;
      case 'cue': {
        const cue = guidedCues()[+value];
        if (!cue) return;
        state.ranges[selectedVideo().id] = { start: cue.start, end: cue.end };
        break;
      }
      case 'mode':
        lab().mode = 'archive';
        state.enabled = value === 'youtube';
        break;
      case 'add':
        if (!addVideo($('#ytURL').value, $('#ytName').value))
          return toast('Link YouTube tidak valid atau batas video tercapai.');
        break;
      case 'range': {
        const range = parseRange($('#ytStart').value, $('#ytEnd').value);
        if (!range) return toast('Waktu tidak valid. Akhir harus sesudah awal, maksimal 12 jam.');
        state.ranges[selectedVideo().id] = range;
        break;
      }
      case 'reload':
        $('#ytPlayer').src = embedURL(selectedVideo().id, clipRange());
        return;
      case 'grade':
        showResult(true);
        return;
      case 'complete':
        if (!completeClip())
          return toast('Isi jawaban atau catatan terlebih dahulu; satu segmen dicatat sekali.');
        break;
      case 'history': {
        if (!state.entries[value] || value === clipKey()) return;
        const [id, start, end] = value.split(':');
        if (!allVideos().some((v) => v.id === id)) return;
        const range = parseRange(start, end === 'end' ? '' : end);
        if (!range) return;
        state.selected = id;
        state.ranges[id] = range;
        break;
      }
      default:
        return;
    }
    clearTimeout(debounce);
    persist();
    render();
  });
}
