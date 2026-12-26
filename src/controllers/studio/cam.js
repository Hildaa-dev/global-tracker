import {
  cam,
  local,
  tracks,
  record,
  draft,
  range,
  importAudio,
  assessCam,
  wave,
  result,
} from '../../models/studio/cam.js';
import { camFeedback } from '../../views/studio/cam.js';
import { coach } from './quota.js';
import { render } from '../core/controller.js';
import { save } from '../core/store.js';
import { $ } from '../../views/shared/dom.js';
let url;
export function clearCam() {
  $('#camAudio')?.pause();
  if (url) URL.revokeObjectURL(url);
  url = null;
}
async function decode(file) {
  const ctx = new OfflineAudioContext(1, 1, 16000);
  const data = await ctx.decodeAudioData(await file.arrayBuffer());
  if (data.numberOfChannels === 1) return data;
  const mono = data.getChannelData(0),
    right = data.getChannelData(1);
  for (let i = 0; i < mono.length; i++) mono[i] = (mono[i] + right[i]) / 2;
  return data;
}
export function attachCam() {
  const root = $('[data-camdesk]');
  if (!root) return;
  const status = $('#camStatus'),
    files = $('#camFiles'),
    audio = $('#camAudio'),
    input = $('#camText');
  if (files)
    files.onchange = async () => {
      files.disabled = true;
      try {
        for (const file of files.files) {
          status.textContent = 'Memeriksa ' + file.name;
          await importAudio(file);
        }
        if (root.isConnected) render();
      } catch (e) {
        if (root.isConnected) {
          render();
          $('#camStatus').textContent = e.message;
        }
      }
    };
  let clip,
    ctrl = false;
  const redraw = () => {
    save(false);
    render();
  };
  const refresh = () => {
    $('#ddFeedback').innerHTML = camFeedback();
    save(false);
  };
  const act = async (key, b) => {
    if (key === 'open') {
      if (files.disabled) return;
      files.disabled = true;
      status.textContent = 'Menyiapkan potongan audio…';
      try {
        const k = b.dataset.track,
          buffer = await decode(local.files.get(k));
        if (root.isConnected) {
          local.buffer = buffer;
          local.active = k;
          render();
        }
      } catch {
        status.textContent = 'Gagal membaca audio. Pilih kembali file.';
        files.disabled = false;
      }
      return;
    }
    switch (key) {
      case 'back':
        local.active = '';
        local.buffer = null;
        render();
        break;
      case 'prev':
      case 'next': {
        const i = record().index + (key === 'prev' ? -1 : 1);
        if (i >= 0 && i < tracks[local.active].cuts.length) {
          record().index = i;
          redraw();
        }
        break;
      }
      case 'play':
        audio.currentTime = 0;
        audio.play().catch(() => {
          status.textContent = 'Tekan play di pemutar audio.';
        });
        input.focus({ preventScroll: true });
        break;
      case 'check':
        if (!result(draft())) {
          status.textContent = 'Tambahkan acuan dulu untuk memeriksa jawaban.';
          $('#camRef').open = true;
          return;
        }
        status.textContent = '';
        assessCam();
        refresh();
        break;
      case 'voice': {
        const d = draft(),
          old = d.ref;
        if (
          !confirm(
            'Kirim satu potongan audio ke Cloudflare untuk transkripsi? Ini memakai kuota AI dan mengganti acuan potongan ini.',
          )
        )
          return;
        b.disabled = true;
        try {
          const data = await new Promise((resolve, reject) => {
            const f = new FileReader();
            f.onload = () => resolve(f.result.split(',')[1]);
            f.onerror = reject;
            f.readAsDataURL(clip);
          });
          const text = await coach('voice', {
            audio: data,
            seconds: Math.ceil(range()[1] - range()[0]),
          });
          if (text && d.ref === old) {
            d.ref = text;
            d.checked = false;
            save(false);
            if (root.isConnected) {
              $('#camKey').value = text;
              status.textContent = 'Transkrip AI tersimpan. Periksa ejaan.';
              refresh();
            }
          }
        } catch {
          status.textContent = 'Transkripsi belum berhasil.';
        } finally {
          b.disabled = false;
        }
        break;
      }
    }
  };
  root.onclick = (e) => {
    const b = e.target.closest('[data-cam]');
    if (b) act(b.dataset.cam, b);
  };
  if (!audio) return;
  clip = wave(local.buffer, range());
  url = URL.createObjectURL(clip);
  audio.src = url;
  audio.playbackRate = cam().speed;
  $('#camSpeed').onchange = (e) => {
    cam().speed = Number(e.target.value);
    audio.playbackRate = cam().speed;
    save(false);
  };
  $('#camIndex').onchange = (e) => {
    record().index = +e.target.value;
    redraw();
  };
  input.oninput = () => {
    draft().text = input.value;
    draft().checked = false;
    refresh();
  };
  $('#camKey').oninput = (e) => {
    draft().ref = e.target.value;
    draft().checked = false;
    draft().done = false;
    refresh();
  };
  root.onkeydown = (e) => {
    if (e.repeat || e.isComposing) return;
    ctrl = e.key === 'Control' && !e.shiftKey && !e.metaKey && !e.altKey;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target !== input) return;
    if (['Enter', 'Escape'].includes(e.key)) {
      e.preventDefault();
      act(e.key === 'Enter' ? 'check' : 'next');
    }
  };
  root.onkeyup = (e) => {
    if (ctrl && e.key === 'Control') act('play');
    ctrl = false;
  };
  root.onfocusout = () => {
    ctrl = false;
  };
  input.focus({ preventScroll: true });
}
