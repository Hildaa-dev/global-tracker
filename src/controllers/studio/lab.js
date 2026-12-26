import { lab, lesson, phrase, entry, grade, finish, navigate } from '../../models/studio/lab.js';
import { lines, feedback, pronunciation } from '../../views/studio/lab.js';
import { render } from '../core/controller.js';
import { save } from '../core/store.js';
import { $ } from '../../views/shared/dom.js';

let player,
  timer,
  recorder,
  limit,
  url,
  requested,
  pendingMic = false;
const status = (text) => {
  if ($('#labStatus')) $('#labStatus').textContent = text;
};
function play() {
  $('#labAudio')?.pause();
  if (!player) {
    requested = true;
    status('Menunggu pemutar. Jika diblokir, buka YouTube lewat tautan di bawah.');
    return;
  }
  const [start, end] = phrase();
  player.loadVideoById({
    videoId: lesson().id,
    startSeconds: start,
    ...(lab().auto ? { endSeconds: end } : {}),
  });
}
function pause() {
  requested = false;
  player?.pauseVideo();
}
function monitor(event) {
  clearInterval(timer);
  if (event.data !== 1) return;
  const p = event.target;
  p.setPlaybackRate(lab().speed);
  const [, end] = phrase();
  timer = setInterval(() => {
    if (!lab().auto) return;
    const t = p.getCurrentTime();
    if (t >= end) {
      p.pauseVideo();
      clearInterval(timer);
    }
  }, 45);
}
function prepare(frame) {
  if (!frame.isConnected) return;
  const fallback = () => {
    if (frame.isConnected) status('Pemutar tidak tersedia. Coba kontrol video atau buka YouTube.');
  };
  const timeout = setTimeout(fallback, 10000);
  function mount() {
    if (!frame.isConnected) return;
    const p = new window.YT.Player(frame, {
      events: {
        onReady: () => {
          clearTimeout(timeout);
          if (!frame.isConnected) {
            p.destroy();
            return;
          }
          player = p;
          const [start, end] = phrase();
          if (!requested && p.getPlayerState() !== 1)
            p.cueVideoById({
              videoId: lesson().id,
              startSeconds: start,
              ...(lab().auto ? { endSeconds: end } : {}),
            });
          status('');
          if (requested) {
            requested = false;
            play();
          }
        },
        onError: fallback,
        onStateChange: (event) => {
          if (frame.isConnected) monitor(event);
        },
      },
    });
  }
  if (window.YT?.Player) return mount();
  window.onYouTubeIframeAPIReady = mount;
  if (!$('#labScript')) {
    const script = document.createElement('script');
    script.id = 'labScript';
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      fallback();
    };
    document.head.append(script);
  }
}
function stopRecording() {
  clearTimeout(limit);
  if (recorder?.state === 'recording') recorder.stop();
  recorder?.stream.getTracks().forEach((t) => t.stop());
  recorder = null;
}
async function record(button) {
  if (recorder) {
    stopRecording();
    return;
  }
  if (pendingMic) return;
  const message = $('#labMic'),
    audio = $('#labAudio');
  let stream;
  try {
    pause();
    audio.pause();
    pendingMic = true;
    button.disabled = true;
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!button.isConnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const r = new MediaRecorder(stream),
      chunks = [];
    recorder = r;
    r.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (!button.isConnected) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }));
      audio.src = url;
      audio.hidden = false;
      message.textContent =
        'Bandingkan jeda dan tekanan kata dengan contoh. Rekaman hanya ada di sini.';
      button.textContent = 'Rekam ulang';
    };
    r.start();
    button.textContent = '■ Hentikan';
    message.textContent = 'Merekam… maksimal 30 detik.';
    limit = setTimeout(stopRecording, 30000);
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    recorder = null;
    message.textContent =
      'Mikrofon tidak tersedia. Pakai HTTPS atau localhost dan izinkan akses mikrofon.';
  } finally {
    pendingMic = false;
    button.disabled = false;
  }
}
export function clearLab() {
  clearInterval(timer);
  requested = false;
  player?.destroy();
  player = null;
  stopRecording();
  if (url) URL.revokeObjectURL(url);
  url = null;
}
function refresh(check = false) {
  if ($('#labFeedback')) $('#labFeedback').innerHTML = feedback(check);
  if ($('#labSounds')) $('#labSounds').innerHTML = pronunciation();
  $('#labLines').innerHTML = lines();
  save(false);
}
function input() {
  const e = entry();
  e.text = $('#labInput').value;
  if (grade().correct) finish();
  refresh();
}
function change({ target: t }) {
  const s = lab(),
    grid = $('.lab-grid');
  if (t.id === 'labLesson') {
    navigate('lesson', t.value);
    save(false);
    render();
    return;
  }
  if (t.id === 'labSpeed') {
    s.speed = Number(t.value);
    player?.setPlaybackRate(s.speed);
  }
  if (t.id === 'labDegree') s.degree = t.value;
  if (t.dataset.option === 'auto' && player) {
    const at = player.getCurrentTime();
    const [start, end] = phrase();
    const playNow = player.getPlayerState() === 1;
    const range = {
      videoId: lesson().id,
      startSeconds: at >= start && at < end ? at : start,
      ...(t.checked ? { endSeconds: end } : {}),
    };
    if (playNow) player.loadVideoById(range);
    else player.cueVideoById(range);
  }
  if (t.dataset.option) {
    s[t.dataset.option] = t.checked;
    grid.dataset.show = s.show;
    grid.dataset.wide = !!s.wide;
    grid.dataset.hide = !!s.hide && s.mode === 'dict';
  }
  refresh();
}
export function attachLab() {
  const root = $('#clipLab');
  if (!root) return;
  prepare($('#labPlayer'));
  root.onchange = change;
  const el = $('#labInput');
  if (!el) return;
  el.oninput = input;
  el.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      refresh(true);
    }
  };
}
export function initLab() {
  document.addEventListener('click', (event) => {
    const b = event.target.closest('[data-lab]');
    if (!b) return;
    const { lab: action, value } = b.dataset;
    switch (action) {
      case 'play':
        play();
        return;
      case 'pause':
        pause();
        return;
      case 'record':
        record(b);
        return;
      case 'listen':
        if (!url) {
          $('#labMic').textContent = 'Rekam dulu, lalu hentikan untuk mendengarkan.';
          return;
        }
        pause();
        $('#labAudio').currentTime = 0;
        $('#labAudio').play();
        return;
      case 'finish':
        finish();
        b.textContent = '✓ Selesai';
        break;
      case 'hint':
        entry().hints.push(Number(value));
        break;
      case 'all':
        entry().hints = grade().words.map((_, i) => i);
        break;
      case 'reset':
        entry().text = '';
        entry().hints = [];
        $('#labInput').value = '';
        break;
      case 'check':
        refresh(true);
        return;
      default:
        navigate(action, value);
        save(false);
        render();
        return;
    }
    refresh();
  });
}
