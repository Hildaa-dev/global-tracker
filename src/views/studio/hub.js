const format = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const percent = (score) => format.format(Number(score)) + '%';
import { dueTexts } from '../../models/studio/writing.js';
import { current, latest, planDay, scheduled, studio } from '../../models/studio/state.js';
import { studyUI } from '../../models/core/runtime.js';
import { esc, goButton, meter, row, skillNames } from './common.js';
import { usageControl } from './usage.js';

const skills = [
  [
    6,
    'Cari bukti dalam teks',
    'Baca dan tandai ide utama',
    'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',
  ],
  [
    7,
    'Dikte dan shadowing',
    'Dengar dan tulis satu segmen',
    'M3 15v-3a9 9 0 0118 0v3M3 13h4v7H5q-2 0-2-2zM21 13h-4v7h2q2 0 2-2z',
  ],
  [
    8,
    'Latihan dua arah',
    'Rekam satu jawaban',
    'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 10v2a7 7 0 0014 0v-2M12 19v3M9 22h6',
  ],
  [
    9,
    'Kalimat sampai esai',
    'Tulis tiga kalimat',
    'M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4M13 21h8',
  ],
  [
    0,
    'Kartu, idiom dan kuis',
    'Ingat kembali satu kata',
    'M8 4h13v15H8zM4 8H3v14h13M11 9h7M11 13h4',
  ],
  [
    10,
    'Rangkuman dan latihan',
    'Cek lima soal grammar',
    'M4 5l2 2 4-4M4 12l2 2 4-4M4 19l2 2 4-4M13 6h8M13 13h8M13 20h8',
  ],
];
function icon(path) {
  return `<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
}
export function studioHeader() {
  const id = studyUI.activePane;
  return `<div class="s-top">${id === 5 ? '<span class="s-kicker">IELTS Academic</span>' : goButton('Ruang IELTS', 5)}<div data-studio-status>${usageControl()}</div></div>
 <div role="status" id="sFeedback" hidden></div>
 ${id === 5 ? '' : `<nav class="s-row s-tabs" aria-label="Pilih keterampilan">${skills.map(([n]) => goButton(n === 0 ? 'Vocabulary Bank' : skillNames[n], n, id === n ? 'main' : '')).join('')}</nav>`}`;
}
export function home(total, saved) {
  const plan = planDay(),
    done = plan.filter((id) => current()[id]).length,
    first = plan.find((id) => !current()[id]);
  const due = scheduled().length + dueTexts().length;
  return `<div class="s-hero"><div>
 <span class="s-kicker">Target band 8.0</span>
 <h1>${done === 3 ? 'Fokus hari ini selesai.' : 'Ruang IELTS'}</h1>
 <p>${first === undefined ? 'Semua latihan hari ini sudah tercatat.' : 'Berikutnya · ' + skills.find(([id]) => id === first)[2] + '.'}</p>
 ${row(goButton(done === 3 ? 'Lihat progres' : 'Mulai ' + skillNames[first], first ?? 2, 'main'), goButton('Review · ' + total, 1))}
 ${due ? goButton(due + ' materi perlu diulang', scheduled().length ? 10 : 9) : ''}
 </div><div class="s-plan"><strong>Fokus hari ini <span>${done} / 3</span></strong>${meter(done, 3)}
 ${plan.map((id) => `<button data-studio="pane" data-val="${id}" class="${current()[id] ? 'done' : ''}"><i>${current()[id] ? '✓' : ''}</i>${skills.find((r) => r[0] === id)[2]}</button>`).join('')}</div></div>
 <div class="s-top"><h2>Latihan per keterampilan</h2><small>${saved} kata tersimpan</small></div>
 <div class="s-grid">${skills
   .map(([id, description, , path]) => {
     const last = latest(id);
     return `<button data-studio="pane" data-val="${id}" class="s-tile"><i>${icon(path)}</i><strong>${id === 0 ? 'Vocabulary Bank' : skillNames[id]}</strong><span>${description}</span><small>${last ? esc(last.date) + (last.score == null ? ' · Tercatat' : ' · ' + percent(last.score)) : 'Belum mulai'}</small></button>`;
   })
   .join('')}</div>${logView()}`;
}
export function logView() {
  const logs = studio().logs;
  if (!logs.length) return '';
  return `<details class="s-paper"><summary>Riwayat Ruang IELTS · ${logs.length}</summary>
 ${logs
   .slice(0, 25)
   .map(
     (r) =>
       `<p>${esc(r.date)} · ${esc(skillNames[r.skill])} · ${esc(r.detail)} ${r.score == null ? '' : '· ' + percent(r.score)}</p>`,
   )
   .join('')}
 <small>25 aktivitas terbaru. Persentase latihan tidak setara dengan band IELTS.</small></details>`;
}
