import { camView } from './cam.js';
import { dailyView } from './daily.js';
import { lab } from '../../models/studio/lab.js';
import { labView } from './lab.js';
import { youtubeState } from '../../models/studio/youtube.js';
import { listeningTabs, youtubeView } from './youtube.js';
import { screen, studio } from '../../models/studio/state.js';
import {
  segment,
  segments,
  draft,
  media,
  interviews,
  conversation,
  question,
  owner,
} from '../../models/studio/media.js';
import { tokenize } from '../../models/listening/compare.js';
import { esc, button, row, output, options, field, title, runAI, goButton } from './common.js';
function recorder(auto = false) {
  return `<div class="s-recorder">
 ${row(auto ? button('Rekam + koreksi AI', 'recordCoach', '', 's-ai main') : '', button(auto ? 'Rekam lokal' : 'Rekam suara', 'record', '', auto ? '' : 'main'), button('Stop', 'stopRecord'), '<strong id="sRecTime"></strong>')}
 ${auto ? '<small>Rekam + koreksi AI: setelah Stop, audio dikirim ke Cloudflare untuk transkripsi, lalu teks dikoreksi (dua permintaan AI). Rekam lokal tidak mengirim audio.</small>' : ''}
 <small>Durasi maksimal 2 menit. Audio sementara di tab ini. Unduh sebelum pindah pertanyaan.</small>
 ${media.recording && media.owner === owner() ? `<audio controls src="${media.url}"></audio><a download="latihan.${media.recording.type.includes('mp4') ? 'mp4' : 'webm'}" href="${media.url}">Unduh rekaman</a>` : ''}</div>`;
}
export function listeningView() {
  if (lab().mode === 'cam') return camView(listeningTabs());
  if (lab().mode === 'dict') return dailyView(listeningTabs());
  if (lab().mode !== 'archive') return labView(listeningTabs());
  if (youtubeState().enabled) return youtubeView();
  const d = draft(),
    [start, end, text] = segment(),
    exam = screen.mode === 'Exam',
    easy = screen.mode === 'Easy';
  const r = d.result;
  const translation = segment()[3];
  const audioOnly = media.key === 'fieldwork';
  return `<section class="s-paper">${title('Listening · video', 'Dengar, tulis, ucapkan')}
 ${listeningTabs()}
 ${row(button('Campus · 3 segmen', 'track', 'campus', !media.local && !audioOnly ? 'main' : ''), button('Fieldwork · 12 segmen', 'track', 'fieldwork', audioOnly ? 'main' : ''))}
 <small>Global Track · Naskah orisinal dan suara sintetis. Enter untuk periksa, Shift + Enter untuk baris baru.</small>
 ${row(`<select id="sMode" aria-label="Tingkat dikte">${options(['Easy', 'Medium', 'Hard', 'Exam'], screen.mode)}</select>`, goButton('Koleksi dikte', 3))}
 <div class="s-split"><div>${audioOnly ? '<div class="gt-audio"><strong>Research briefing</strong><p>Fieldwork · B1–B2</p><audio id="sVideo" preload="auto"></audio><progress id="gtTime" aria-label="Progres audio" max="5" value="0"></progress></div>' : '<video id="sVideo" playsinline preload="auto" aria-label="Video latihan"></video>'}
 ${row(
   button('Putar segmen', 'play', '', 'main'),
   button('Jeda', 'pause'),
   exam ? '' : button(media.loop ? 'Ulang aktif' : 'Ulang otomatis', 'loop'),
   `<select id="sSpeed" aria-label="Kecepatan" ${exam ? 'disabled' : ''}>${options(
     [0.5, 0.75, 1, 1.25, 1.5, 2].map((k) => [k, k + '×']),
     exam ? 1 : screen.speed,
   )}</select>`,
 )}
 <small>${esc(media.name || 'Campus · Workshop')} · ${start.toFixed(1)}–${end.toFixed(1)} detik</small>
 <p id="sPlayback" role="status"></p>
 <details><summary>Latihan pakai video sendiri</summary>
 <p>Pilih video dan subtitle Inggris SRT/VTT yang waktunya cocok. Maksimal 150 segmen. File diputar lokal. Jawaban yang disimpan tetap di perangkat ini.</p>
 <label>Video<input id="sLocal" type="file" accept="video/*"></label>
 <label>Subtitle<input type="file" id="sSub" accept=".vtt,.srt"></label>
 ${row(button('Buka video', 'openVideo'), button('Video bawaan', 'resetVideo'))}</details></div>
 <div class="s-side"><span class="s-kicker">Segmen ${screen.part + 1} / ${segments().length}</span>
 ${field('Ketik yang lo dengar', 'sDict', d.text, 'Coba tanpa membuka kata…', 650)}<small id="sLive" role="status"></small>
 ${
   !exam && screen.mode !== 'Hard' && !r
     ? `<div class="s-masks">${tokenize(text)
         .map((word, i) =>
           button(
             d.hints.includes(i)
               ? word
               : (easy ? word[0] : '') + '•'.repeat(Math.max(1, word.length - Number(easy))),
             'reveal',
             i,
           ),
         )
         .join(
           '',
         )}</div><small>Ketuk untuk melihat kata. Kata yang dibuka tidak mendapat poin.</small>`
     : `<small>${exam ? 'Satu kali putar pada 1× per percobaan, tanpa petunjuk.' : 'Tanpa petunjuk kata.'}</small>`
 }
 ${row(button('Periksa', 'dictate', '', 'main'), button('Coba lagi', 'retryVideo'))}
 <div id="sGraded">${r ? output(r.score + '% · ' + text + '\nTerlewat · ' + (r.miss.join(', ') || 'tidak ada') + '\nTambahan · ' + (r.extra.join(', ') || 'tidak ada') + '\nPetunjuk · ' + d.hints.length + ' kata') : ''}
 ${r && translation ? `<div class="s-info"><strong>Terjemahan Indonesia</strong><p>${esc(translation)}</p><small>Naskah Global Track · Latihan dikte</small></div>` : ''}
 ${
   !media.local && r
     ? '<details><summary>Semua segmen dan terjemahan</summary>' +
       segments()
         .map(
           ([a, b, t, id], i) =>
             '<article>' +
             button(a.toFixed(2) + '–' + b.toFixed(2) + ' s', 'seekPart', i) +
             '<p lang="en">' +
             esc(t) +
             '</p><p>' +
             esc(id) +
             '</p></article>',
         )
         .join('') +
       '</details>'
     : ''
 }
 </div>${row(screen.part ? button('Sebelumnya', 'part', screen.part - 1) : '', screen.part + 1 < segments().length ? button('Selanjutnya', 'part', screen.part + 1) : goButton('Latihan dikte lain', 3))}</div></div>
 <h3>Shadowing</h3><p>Tirukan satu segmen. Putar ulang rekaman lo dan bandingkan jeda serta tekanannya.</p>${recorder()}</section>`;
}
function turns(items) {
  return items
    .map(
      (t) =>
        `<div class="s-info"><strong>${esc(t.question)}</strong><p>${esc(t.answer)}</p>${output(t.ai)}</div>`,
    )
    .join('');
}
export function speakingView() {
  const c = conversation(),
    finished = c.turns.length >= 3;
  const hints = [
    'Jawab dengan satu pendapat. Coba “In my experience, …”',
    'Tambahkan alasan dengan “The main reason is …”',
    'Beri contoh spesifik. Coba “For example, in my last class, …”',
  ];
  return `<section class="s-paper">${title('Speaking · tiga giliran', 'Simulasi percakapan')}
 <select id="sInterview" aria-label="Pilih wawancara">${options(
   interviews.map(([name], i) => [i, name]),
   screen.conversation,
 )}</select>
 ${
   finished
     ? `<h3>Tiga jawaban tersimpan</h3>${button('Mulai sesi baru', 'newInterview', '', 'main')}`
     : `<div class="s-split"><div><span class="s-kicker">Pertanyaan ${c.turns.length + 1}/3</span><h3 class="s-prompt">${esc(question())}</h3>
 ${button('Butuh ide · ' + screen.help + '/3', 'help')}${output(hints.slice(0, screen.help).join('\n'))}${recorder(true)}</div>
 <div class="s-side">${field('Transkrip atau jawaban ketik', 'sVoice', c.draft, 'Ketikan manual tetap bisa dipakai tanpa AI.', 3200)}
 ${row(runAI('Transkripsi AI', 'transcribe'), runAI('Feedback & pertanyaan AI', 'askS'))}
 <small>Transkripsi mengirim audio ke Cloudflare. Feedback membahas teks dan ide, tanpa menilai pelafalan. Tanpa AI, pertanyaan memakai daftar latihan.</small>
 ${output(c.ai)}${c.follow ? output('Pertanyaan lanjutan · ' + c.follow) : ''}
 ${button(c.turns.length === 2 ? 'Selesaikan sesi' : 'Kirim & lanjutkan', 'nextVoice', '', 'main')}</div></div>`
 }
 ${turns(c.turns)}
 <details><summary>Riwayat sesi</summary>${
   studio()
     .history.map((h) => `<h3>${esc(h.title)} · ${esc(h.date)}</h3>${turns(h.turns)}`)
     .join('') || '<p>Riwayat muncul setelah memulai sesi berikutnya.</p>'
 }</details></section>`;
}
