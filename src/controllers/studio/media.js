import { attachCam, clearCam } from './cam.js';
import { attachDaily, clearDaily } from './daily.js';
import { attachLab, clearLab } from './lab.js';
import { save } from '../core/store.js';
import { quota } from '../../models/studio/quota.js';
import fieldwork from '../../../public/audio/fieldwork.mp3';
import { warmTranscript } from '../../models/listening/transcripts.js';
import campusMP4 from '../../../public/audio/campus.mp4';
import campusWebM from '../../../public/audio/campus.webm';
import {
  media,
  owner,
  parseCues,
  segment,
  draft,
  conversation,
  question,
  assess,
  interviews,
  splitCoach,
} from '../../models/studio/media.js';
import { screen, studio, mark } from '../../models/studio/state.js';
import { notes } from '../../models/studio/writing.js';
import { today } from '../../models/shared/date.js';
import { $ } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';
import { coach } from './quota.js';
import { render } from '../core/controller.js';

let pending = false,
  recorder = null,
  start = 0,
  ticker,
  generation = 0,
  playTimer;
function stop() {
  if (recorder?.state === 'recording') recorder.stop();
  recorder?.stream.getTracks().forEach((track) => track.stop());
  clearInterval(ticker);
  recorder = null;
}
export function discard() {
  if (media.url) URL.revokeObjectURL(media.url);
  media.recording = null;
  media.url = '';
}
function pause() {
  clearInterval(playTimer);
  $('#sVideo')?.pause();
}
export function clearMedia() {
  clearCam();
  clearDaily();
  clearLab();
  generation++;
  pause();
  stop();
}
export function attachMedia() {
  attachCam();
  if (!document.querySelector('[data-camdesk]')) attachDaily();
  attachLab();
  const v = $('#sVideo');
  screen.recordMode = v ? 'shadow' : 'voice';
  if (!$('#sRecTime') || media.owner !== owner()) discard();
  if (!v) return;
  if (!media.local) warmTranscript(media.key || 'campus');
  v.src =
    media.key === 'fieldwork'
      ? fieldwork
      : media.source || (v.canPlayType('video/mp4; codecs="avc1.42E01E"') ? campusMP4 : campusWebM);
  v.onloadedmetadata = () => {
    v.currentTime = segment()[0];
  };
  v.onerror = () => {
    if (media.key !== 'fieldwork' && !media.source && v.src === campusMP4) v.src = campusWebM;
    else $('#sPlayback').textContent = 'Video tidak didukung di browser ini.';
  };
}
async function startRecording(auto = false) {
  if (pending || recorder) return;
  if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder)
    return toast('Mikrofon tidak tersedia. Ketik jawaban manual.');
  const key = owner(),
    ticket = generation;
  if (auto && (!quota.state?.enabled || quota.state.blocked || quota.state.used >= 9500)) {
    toast('AI belum aktif atau kuota habis. Gunakan Rekam lokal.');
    return;
  }
  if (auto && conversation().draft && !confirm('Ganti draf dengan transkripsi rekaman baru?'))
    return;
  let stream;
  pending = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (ticket !== generation) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const parts = [],
      r = new MediaRecorder(stream);
    recorder = r;
    discard();
    start = Date.now();
    r.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    r.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      if (ticket !== generation || key !== owner()) return;
      if (!parts.length) {
        toast('Audio kosong. Silakan rekam ulang.');
        return;
      }
      media.recording = new Blob(parts, { type: r.mimeType || parts[0].type });
      media.url = URL.createObjectURL(media.recording);
      media.owner = key;
      media.seconds = Math.min(125, Math.max(1, Math.ceil((Date.now() - start) / 1000)));
      if (auto) {
        const c = conversation(),
          prompt = question();
        if ($('#sRecTime')) $('#sRecTime').textContent = 'Memproses transkripsi & feedback…';
        try {
          const ok = await transcribe(c, true);
          if (ok) {
            save(false);
            if (ticket === generation && key === owner()) await feedbackSpeaking(c, prompt);
          }
        } catch {
          toast('AI gagal merespons. Rekaman lokal tetap tersedia.');
        }
        save(false);
        if (ticket !== generation || key !== owner()) return;
      }
      render();
    };
    r.start();
    $('#sRecTime').textContent = 'Merekam…';
    ticker = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      if (elapsed >= 120) return stop();
      if ($('#sRecTime')) $('#sRecTime').textContent = 'Merekam · ' + elapsed + ' d';
    }, 250);
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    stop();
    toast('Rekaman gagal. Cek izin mikrofon atau gunakan teks.');
  } finally {
    pending = false;
  }
}
async function play() {
  const v = $('#sVideo'),
    exam = screen.mode === 'Exam',
    d = draft();
  if (exam && d.played) return toast('Satu kali putar. Pilih Coba lagi untuk percobaan baru.');
  const [from, to] = segment();
  const ticket = generation;
  pause();
  v.playbackRate = exam ? 1 : screen.speed;
  try {
    if (!v.readyState)
      await new Promise((resolve, reject) => {
        v.addEventListener('loadedmetadata', resolve, { once: true });
        setTimeout(reject, 4000);
      });
    if (ticket !== generation) return;
    v.currentTime = from;
    await v.play();
    if (ticket !== generation) {
      v.pause();
      return;
    }
    d.played = true;
    playTimer = setInterval(() => {
      const clock = $('#gtTime');
      if (clock) clock.value = v.currentTime - from;
      if (v.currentTime >= to || v.ended) {
        if (media.loop && !exam) {
          v.currentTime = from;
          v.play().catch(pause);
        } else pause();
      }
    }, 22);
  } catch {
    toast('Segmen belum bisa diputar. Cek format atau durasi video.');
  }
}
async function readVideo(local) {
  let file, cues;
  if (local) {
    file = $('#sLocal').files[0];
    const subs = $('#sSub').files[0];
    if (!file || !subs || subs.size > 1000000)
      return toast('Pilih video dan SRT/VTT di bawah 1 MB.');
    cues = parseCues(await subs.text());
    if (!cues.length) return toast('Tidak ada segmen valid di subtitle.');
  }
  if (media.source) URL.revokeObjectURL(media.source);
  Object.assign(media, {
    key: file ? [file.name, file.size, file.lastModified].join('-') : '',
    source: file ? URL.createObjectURL(file) : '',
    name: file?.name || '',
    local: cues || null,
  });
  screen.part = 0;
}
async function transcribe(c, replace = false) {
  if (!media.recording || media.owner !== owner()) return toast('Rekam dulu, lalu tekan Stop.');
  if (media.recording.size > 4000000)
    return toast('Rekaman terlalu besar. Coba jawaban lebih singkat.');
  if (!replace && c.draft && !confirm('Ganti teks yang ada dengan hasil transkripsi?')) return;
  const before = c.draft;
  const audio = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(media.recording);
  });
  const answer = await coach('voice', { audio, seconds: media.seconds });
  if (answer && c.draft === before) {
    c.draft = answer;
    c.ai = '';
    c.follow = '';
    return true;
  }
  return false;
}
async function feedbackSpeaking(c, prompt) {
  const before = c.draft;
  if (!before.trim()) return false;
  const text = await coach('speaking', { text: prompt + '\n' + before });
  if (text && before === c.draft) {
    const { next, ai } = splitCoach(text);
    c.ai = ai;
    c.follow = next;
    return true;
  }
  return false;
}
export async function mediaAction(action, key) {
  if (action === 'record' || action === 'recordCoach') {
    pause();
    await startRecording(action === 'recordCoach');
    return false;
  }
  if (recorder && action !== 'stopRecord')
    return toast('Tekan Stop untuk menyelesaikan rekaman dahulu.');
  if (action === 'stopRecord') {
    stop();
    return false;
  }
  if (action === 'play') {
    await play();
    return true;
  }
  if (action === 'pause') {
    pause();
    return false;
  }
  if (action === 'loop') {
    media.loop = !media.loop;
    return true;
  }
  if (action === 'part' || action === 'seekPart') {
    screen.part = +key;
    return true;
  }
  if (action === 'track') {
    if (!['campus', 'fieldwork'].includes(key)) return false;
    await readVideo(false);
    media.key = key;
    media.name = key === 'fieldwork' ? 'Fieldwork · Research briefing' : 'Campus · Workshop';
    media.loop = false;
    return true;
  }
  if (action === 'resetVideo' || action === 'openVideo') {
    await readVideo(action === 'openVideo');
    return true;
  }
  if (action === 'reveal' || action === 'retryVideo' || action === 'dictate') {
    const d = draft();
    if (action === 'reveal' && !d.hints.includes(+key)) d.hints.push(+key);
    if (action === 'retryVideo')
      Object.assign(d, { text: '', hints: [], result: null, played: false });
    if (action === 'dictate') {
      if (!d.text.trim()) {
        toast('Ketik jawaban dahulu.');
        return false;
      }
      if (d.result) return false;
      d.result = assess(segment()[2], d.text, d.hints);
      mark(7, d.result.score, screen.mode + ' · segmen ' + (screen.part + 1));
    }
    return true;
  }
  const c = conversation();
  switch (action) {
    case 'help':
      screen.help = (screen.help + 1) % 4;
      break;
    case 'transcribe':
      await transcribe(c);
      break;
    case 'askS': {
      if (!c.draft.trim()) return toast('Isi jawaban dahulu.');
      await feedbackSpeaking(c, question());
      break;
    }
    case 'nextVoice': {
      if (!c.draft.trim()) return toast('Isi transkrip atau ketik jawaban.');
      const ai =
        c.ai ||
        notes(c.draft).join('\n') ||
        'Putar ulang jawaban. Periksa apakah ada alasan dan contoh spesifik.';
      c.turns.push({ question: question(), answer: c.draft, ai });
      mark(8, null, interviews[screen.conversation][0]);
      Object.assign(c, { draft: '', next: c.follow || '', follow: '', ai: '' });
      screen.help = 0;
      break;
    }
    case 'newInterview': {
      const { history, spoken } = studio();
      history.unshift({ title: interviews[screen.conversation][0], date: today(), turns: c.turns });
      history.length = Math.min(25, history.length);
      delete spoken[screen.conversation];
      screen.help = 0;
      break;
    }
    default:
      return false;
  }
  return true;
}
