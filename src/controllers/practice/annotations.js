import { render } from '../core/controller.js';
import {
  annotationUI,
  practiceSelection,
  practiceUI,
  workspace,
} from '../../models/core/runtime.js';
import { readPreference, storePreference } from '../../models/core/store.js';
import {
  cloudInk,
  inkKey,
  paperState,
  readInkPage,
  sheetPages,
  studioId,
  writeInkPage,
} from '../../models/practice/annotations.js';
import { getSet } from '../../models/practice/session.js';
import {
  paintStrokes,
  renderAnnotationHelp,
  renderWorksheet,
} from '../../views/practice/annotations.js';
import { toast } from '../../views/shared/ui.js';

let studio = null,
  studioPage = 0,
  studioTool = 'pen',
  studioColor = '#1759bd',
  studioWidth = 3,
  studioView = false;

let inkTimer = null,
  inkPoll = null,
  stroke = null,
  dirty = false,
  uploading = false,
  inkRevision = 0,
  inkEpoch = 0,
  inkConflict = false;

function studioPersist() {
  try {
    storePreference(inkKey, JSON.stringify(practiceUI.inkStore));
  } catch {
    toast('Penyimpanan anotasi lokal penuh; sinkronkan atau ekspor.');
  }
}

function setupStudio() {
  const root = document.querySelector('#studio-root'),
    s = getSet(annotationUI.studioSession);
  if (!root || !s) return;
  const pages = sheetPages(s);
  studioPage = Math.max(0, Math.min(studioPage, pages.length - 1));
  const section = pages[studioPage],
    key = studioId(s, studioPage),
    epoch = ++inkEpoch;
  clearInterval(inkPoll);
  clearTimeout(inkTimer);
  stroke = null;
  dirty = cloudInk && !!paperState(key).pending;
  uploading = false;
  inkConflict = false;
  inkRevision = paperState(key).rev || 0;
  const { base, canvas, c, W, H } = renderWorksheet(
    root,
    pages,
    studioPage,
    studioColor,
    studioView,
    section,
    s,
  );
  studio = {
    key,
    epoch,
    canvas,
    base,
    c,
    W,
    H,
  };
  const status = (t) => {
    const el = document.querySelector('#ink-status');
    if (el) el.textContent = t;
  };
  studio.status = status;
  function buttons() {
    for (const [id, tool] of [
      ['#ink-pen', 'pen'],
      ['#ink-high', 'high'],
      ['#ink-erase', 'erase'],
    ])
      root.querySelector(id).classList.toggle('active', studioTool === tool);
    root.querySelector('#ink-view').classList.toggle('active', studioView);
    root.querySelector('#ink-view').textContent = studioView ? 'Mode lihat ✓' : 'Mode tulis';
    canvas.style.cursor = studioView ? 'default' : 'crosshair';
    canvas.style.touchAction = studioView ? 'pan-y' : 'none';
  }
  buttons();
  drawInk();
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return [
      Math.round(((e.clientX - r.left) * W) / r.width),
      Math.round(((e.clientY - r.top) * H) / r.height),
    ];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (studioView || stroke || inkConflict) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    stroke = {
      id: e.pointerId,
      tool: studioTool,
      color: studioColor,
      width: studioTool === 'high' ? 21 : studioTool === 'erase' ? 28 : studioWidth,
      points: [pos(e)],
    };
    drawInk();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!stroke || stroke.id !== e.pointerId) return;
    e.preventDefault();
    for (const z of e.getCoalescedEvents?.() || [e]) {
      if (stroke.points.length < 1800) stroke.points.push(pos(z));
    }
    drawInk();
  });
  function end(e) {
    if (!stroke || stroke.id !== e.pointerId) return;
    const strokes = paperState(key).strokes;
    if (strokes.length < 400)
      strokes.push({
        ...stroke,
        id: undefined,
      });
    else status('Batas coretan tercapai; ekspor dan bersihkan halaman.');
    stroke = null;
    inkChanged();
  }
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  root.querySelector('#studio-page').onchange = async (e) => {
    const p = Number(e.target.value);
    await flushInk();
    if (dirty) {
      status('Coretan belum tersinkron; pilih Sinkronkan sebelum pindah halaman.');
      e.target.value = studioPage;
      return;
    }
    studioPage = p;
    setupStudio();
  };
  for (const [id, tool] of [
    ['#ink-pen', 'pen'],
    ['#ink-high', 'high'],
    ['#ink-erase', 'erase'],
  ])
    root.querySelector(id).onclick = () => {
      studioTool = tool;
      buttons();
    };
  root.querySelector('#ink-color').oninput = (e) => (studioColor = e.target.value);
  root.querySelector('#ink-width').value = String(studioWidth);
  root.querySelector('#ink-width').onchange = (e) => (studioWidth = Number(e.target.value));
  root.querySelector('#ink-undo').onclick = () => {
    if (studioView || inkConflict) return;
    paperState(key).strokes.pop();
    inkChanged();
  };
  root.querySelector('#ink-clear').onclick = () => {
    if (
      !studioView &&
      !inkConflict &&
      confirm(
        cloudInk
          ? 'Bersihkan semua coretan halaman ini di kedua perangkat?'
          : 'Bersihkan semua coretan halaman ini?',
      )
    ) {
      paperState(key).strokes = [];
      inkChanged();
    }
  };
  root.querySelector('#ink-export').onclick = () => {
    const x = document.createElement('canvas');
    x.width = W;
    x.height = H;
    const xc = x.getContext('2d');
    xc.drawImage(base, 0, 0);
    xc.drawImage(canvas, 0, 0);
    const a = document.createElement('a');
    a.href = x.toDataURL('image/png');
    a.download = key + '.png';
    a.click();
  };
  root.querySelector('#ink-view').onclick = () => {
    studioView = !studioView;
    buttons();
    if (studioView) flushInk();
  };
  root.querySelector('#ink-sync').onclick = async () => {
    if (inkConflict) {
      if (
        !confirm(
          'Ada versi terbaru perangkat lain. Muat versi cloud dan gantikan coretan lokal yang konflik? Ekspor dulu untuk menyimpan salinan.',
        )
      )
        return;
      inkConflict = false;
      dirty = false;
      paperState(key).pending = false;
      studioPersist();
    }
    if (dirty) await flushInk();
    else await fetchInk();
  };
  if (cloudInk) {
    if (dirty) flushInk();
    else fetchInk();
    inkPoll = setInterval(() => {
      if (!stroke && !dirty && !uploading && !inkConflict) fetchInk();
    }, 2200);
  } else {
    root.querySelector('#ink-sync').disabled = true;
    root.querySelector('.studio-help').innerHTML = renderAnnotationHelp();
    status('Mode lokal · coretan tersimpan di perangkat ini.');
  }
}

function drawInk() {
  if (!studio) return;
  paintStrokes(studio, paperState(studio.key).strokes, stroke);
}

function inkChanged() {
  if (!studio) return;
  if (!cloudInk) {
    dirty = false;
    paperState(studio.key).pending = false;
    studioPersist();
    drawInk();
    studio.status('Tersimpan di perangkat ini');
    return;
  }
  dirty = true;
  paperState(studio.key).pending = true;
  studioPersist();
  drawInk();
  studio.status('Tersimpan lokal · menyinkronkan…');
  clearTimeout(inkTimer);
  inkTimer = setTimeout(flushInk, 350);
}

async function fetchInk() {
  if (!cloudInk || !studio || dirty || uploading || stroke) return;
  const st = studio;
  try {
    const r = await readInkPage(st.key);
    if (!r.ok) throw Error('sync ' + r.status);
    const data = await r.json();
    if (studio !== st || dirty || uploading || stroke) return;
    const p = paperState(st.key);
    if (data.rev === 0 && p.strokes.length && p.rev === 0) {
      inkRevision = 0;
      dirty = true;
      await flushInk();
      return;
    }
    if (data.rev !== inkRevision) {
      practiceUI.inkStore[st.key] = {
        strokes: data.strokes,
        rev: data.rev,
      };
      inkRevision = data.rev;
      studioPersist();
      drawInk();
    }
    st.status(
      'Cloud tersambung · ' + (studioView ? 'mode lihat' : 'mode tulis') + ' · revisi ' + data.rev,
    );
  } catch {
    if (studio === st)
      st.status(
        'Offline / sync belum tersedia · coretan lokal tetap tersimpan. Gunakan Sidecar atau ekspor PNG.',
      );
  }
}

async function flushInk() {
  if (!cloudInk || !studio || !dirty || uploading || inkConflict) return;
  const st = studio,
    p = paperState(st.key),
    snapshot = JSON.stringify(p.strokes),
    rev = inkRevision;
  uploading = true;
  try {
    const r = await writeInkPage(st.key, rev, p.strokes);
    if (studio !== st) {
      if (r.ok) {
        const data = await r.json();
        p.rev = data.rev;
        p.pending = JSON.stringify(p.strokes) !== snapshot;
        studioPersist();
      }
      return;
    }
    if (r.status === 409) {
      inkConflict = true;
      st.status(
        'Konflik: perangkat lain telah menulis. Ekspor PNG untuk salinan, lalu klik Sinkronkan untuk memuat cloud.',
      );
      return;
    }
    if (!r.ok) throw Error('sync ' + r.status);
    const data = await r.json();
    inkRevision = data.rev;
    p.rev = data.rev;
    dirty = JSON.stringify(p.strokes) !== snapshot;
    p.pending = dirty;
    studioPersist();
    st.status('Tersinkron · revisi ' + data.rev);
    if (dirty) inkTimer = setTimeout(flushInk, 350);
  } catch {
    if (studio === st)
      st.status(
        'Coretan tersimpan lokal · koneksi cloud belum tersedia. Klik Sinkronkan untuk coba lagi.',
      );
  } finally {
    if (studio === st) uploading = false;
  }
}

function closeStudio() {
  if (studio) {
    clearInterval(inkPoll);
    clearTimeout(inkTimer);
    if (dirty && !uploading) flushInk();
    studio = null;
    stroke = null;
  }
  annotationUI.studioSession = null;
}

function studioAction(a) {
  if (a !== 'studio-toggle') return false;
  if (annotationUI.studioSession === practiceSelection.activeSet) {
    closeStudio();
    render();
  } else {
    closeStudio();
    annotationUI.studioSession = practiceSelection.activeSet;
    studioPage = 0;
    studioView = false;
    render();
  }
  return true;
}

function studioAfterRender() {
  if (
    annotationUI.studioSession &&
    workspace.tab === 'practice' &&
    practiceUI.practiceView === 'test' &&
    practiceSelection.activeSet === annotationUI.studioSession
  ) {
    if (document.querySelector('#studio-root')) setupStudio();
  } else if (annotationUI.studioSession) closeStudio();
}

function initPracticeAnnotations() {
  try {
    practiceUI.inkStore = JSON.parse(readPreference(inkKey) || '{}') || {};
  } catch {}
}

export { initPracticeAnnotations, studioAction, studioAfterRender, studioPersist };
