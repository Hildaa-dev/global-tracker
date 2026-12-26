import { lab } from '../../models/studio/lab.js';
import {
  levels,
  playlist,
  currentLevel,
  completedVideo,
  guidedCues,
  activeCue,
  channels,
  resultText,
  allVideos,
  clipKey,
  clipNote,
  clipRange,
  embedURL,
  selectedVideo,
  timeLabel,
  youtubeState,
} from '../../models/studio/youtube.js';
import { esc, field, options, title } from './common.js';
function action(label, key, value = '', main = false) {
  return `<button type="button" class="s-btn ${main ? 'main' : ''}" data-youtube="${esc(key)}" data-value="${esc(value)}">${esc(label)}</button>`;
}
export function listeningTabs() {
  const active = youtubeState().enabled;
  return `<div class="s-row yt-tabs" aria-label="Sumber latihan Listening">
    ${['dict', 'cam', 'shadow'].map((m, i) => `<button type="button" data-lab="mode" data-value="${m}" class="s-btn ${lab().mode === m ? 'main' : ''}">${['Dikte', 'Cambridge', 'Shadowing'][i]}</button>`).join('')}
    ${action('Dikte bawaan', 'mode', 'local', lab().mode === 'archive' && !active)}
    ${action('Arsip video', 'mode', 'youtube', lab().mode === 'archive' && active)}
  </div>`;
}
export function youtubeView() {
  const video = selectedVideo(),
    range = clipRange(),
    note = clipNote(),
    state = youtubeState();
  const cue = activeCue(),
    cues = guidedCues(),
    ready = cue && cue.en === note.reference;
  const level = currentLevel(),
    list = playlist(level),
    index = list.findIndex((v) => v.id === video.id);
  const watch = 'https://www.youtube.com/watch?v=' + video.id + '&t=' + range.start + 's';
  const saved = Object.entries(state.entries).filter(([, n]) => n.answer || n.notes || n.completed);
  return `<section class="s-paper yt-workspace">${title('Listening · video', 'Dengar, tulis, ucapkan')}
    ${listeningTabs()}
    <div class="s-row">${levels.map((l) => action(l + ' · ' + playlist(l).filter((v) => completedVideo(v.id)).length + '/20', 'level', l, l === level)).join('')}${action('Video bebas', 'free', '', !level)}</div>
    <p class="small muted">${level ? level + ' · Latihan ' + (index + 1) + ' dari 20 · Level perkiraan untuk cuplikan. Putar tanpa CC, ketik lalu tekan Enter. Shift + Enter untuk baris baru.' : 'Koleksi lama dan video sendiri. Untuk latihan dengan transkrip, pilih B1 sampai C2.'}</p>
    <div class="s-split yt-layout">
      <div>
        <label for="ytSelect">Pilih video belajar</label>
        <select id="ytSelect">${options(
          (level
            ? list
            : allVideos().filter(
                (v) => !levels.includes(v.level) || !playlist(v.level).some((x) => x.id === v.id),
              )
          ).map((v, i) => [
            v.id,
            (level
              ? (completedVideo(v.id) ? '✓ ' : '') + (i + 1) + '. '
              : guidedCues(v.id).length
                ? 'Dikte siap · '
                : 'Latihan bebas · ') +
              v.title +
              ' · ' +
              v.channel,
          ]),
          video.id,
        )}</select>
        ${cues.length ? '<div class="s-row">' + cues.map((c, i) => action(c.opening ? 'Dialog pembuka' : 'Segmen ' + (i + 1), 'cue', i, cue?.from === c.from)).join('') + action('Video penuh', 'full') + '</div>' : ''}
        <div class="yt-player"><iframe title="${esc(video.title)}" id="ytPlayer" src="${esc(embedURL(video.id, range))}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
        <div class="yt-meta"><strong>${esc(video.title)}</strong><span class="small muted">${esc(video.channel)} · ${esc(video.level)}</span></div>
        <div class="s-row">${action('Muat ulang segmen', 'reload')}<a class="s-btn" href="${esc(watch)}" target="_blank" rel="noopener">Buka di YouTube</a></div>
        ${video.referencePage ? '<p><a href="' + esc(video.referencePage) + '" target="_blank" rel="noopener noreferrer">Buka transkrip dari penerbit video</a></p>' : ''}
        <small>Putar, jeda, replay, subtitle dan kecepatan lewat kontrol asli YouTube (jika tersedia). Jika video tidak mengizinkan embed, buka lewat tombol YouTube.</small>
        <details><summary>Atur waktu sendiri</summary><div class="yt-range">
          <label>Mulai<input id="ytStart" value="${esc(timeLabel(range.start))}" inputmode="numeric" placeholder="0:00" maxlength="8"></label>
          <label>Selesai (opsional)<input id="ytEnd" value="${esc(timeLabel(range.end))}" inputmode="numeric" placeholder="0:30" maxlength="8"></label>
          ${action('Terapkan segmen', 'range', '', true)}
        </div>
        <small>Format menit:detik atau detik. Contoh 1:20 sampai 1:40. Batas durasi mengikuti video. Tiap rentang punya catatan terpisah.</small></details>
        <details><summary>Tambah video YouTube sendiri</summary>
          <label>Link video atau ID<input id="ytURL" type="text" placeholder="https://youtu.be/..." maxlength="300"></label>
          <label>Judul (opsional)<input id="ytName" placeholder="Misalnya: Academic lecture" maxlength="110"></label>
          ${action('Simpan & buka video', 'add', '', true)}
        </details>
      </div>
      <div class="s-side">
        <span class="s-kicker">LATIHAN LISTENING</span>
        ${level && ready ? '<small>' + { B1: 'Dengar dua kali. Tangkap kata kerja dulu, lalu lengkapi kalimat.', B2: 'Tangkap frasa yang terdengar menyambung. Ulang sekali untuk cek detail.', C1: 'Tulis dalam sekali putar. Setelah memeriksa, parafrasekan inti ucapan di catatan.', C2: 'Dikte sekali putar dengan kecepatan asli. Di catatan, jelaskan nuansa atau asumsi pembicara lalu tulis ulang dengan ragam berbeda.' }[level] + '</small>' : ''}
        <h3>${esc(timeLabel(range.start))}${range.end == null ? ' – akhir video' : ' – ' + esc(timeLabel(range.end))}</h3>
        ${ready ? '<p>' + (cue.opening ? 'Tulis ucapan pembicara pertama saja, lalu jeda. Pemutar menyediakan satu menit pembuka.' : 'Tulis cuplikan ' + cue.from + '–' + cue.to + ' detik. Abaikan bunyi tambahan akibat pembulatan pemutar.') + '</p>' : '<p>' + esc(video.task) + '</p>' + action('Buka dikte siap pakai', 'guided')}

        ${field('Ketik yang lo dengar', 'ytAnswer', note.answer, 'Dengarkan satu bagian, lalu tulis tanpa melihat CC…', 2000)}
        <details><summary>${ready ? 'Ganti acuan (opsional)' : 'Teks acuan sendiri (opsional)'}</summary>
          <label>Impor subtitle (SRT/VTT, maksimal 1 MB)<input id="ytCueFile" type="file" accept=".srt,.vtt"></label>
          ${
            state.cues[video.id]?.length
              ? '<label>Pilih segmen subtitle<select id="ytCue"><option value="">Pilih segmen</option>' +
                options(
                  state.cues[video.id].map(([a, b], i) => [
                    i,
                    timeLabel(Math.floor(a)) +
                      '–' +
                      timeLabel(Math.ceil(b)) +
                      ' · segmen ' +
                      (i + 1),
                  ]),
                  '',
                ) +
                '</select></label><small>Waktu pemutar dibulatkan ke detik. Cocokkan dengan audio sebelum menilai.</small>'
              : ''
          }
          
          <p>Untuk video lain, cari “Tampilkan transkrip” di deskripsi YouTube jika tersedia. Salin bagian yang sesuai dan boleh lo gunakan, atau pakai SRT/VTT dari pembuat video. Untuk latihan tanpa unggah, pilih Dikte siap dan pilih segmen.</p>
          ${field('Teks acuan', 'ytReference', note.reference, 'Tempel transkrip segmen di sini…', 2000)}
        </details>
        ${action('Periksa dikte', 'grade', '', true)}
        <div id="ytResult" class="s-reply" role="status" aria-live="polite">${esc(resultText(note))}</div>
        ${ready ? '<div id="ytScript" class="gt-guided" ' + (note.result ? '' : 'hidden') + '><strong>Transkrip cuplikan</strong><p lang="en">' + esc(cue.en) + '</p><strong>Terjemahan</strong><p>' + esc(cue.translation) + '</p><a href="' + esc(cue.source) + '" target="_blank" rel="noopener noreferrer">Sumber teks · ' + esc(video.channel) + '</a></div>' : ''}
        ${field('Catatan & vocabulary baru', 'ytNotes', note.notes, 'Ide utama, kata baru, atau bagian yang susah didengar…', 6000)}
        ${note.completed ? '<p class="small yt-done">✓ Latihan tercatat · ' + esc(note.completed) + '</p>' : action('Catat latihan selesai', 'complete', '', true)}
        ${level ? '<div class="s-row">' + (index ? action('Sebelumnya', 'lesson', list[index - 1].id) : '') + (list[index + 1] ? action('Latihan berikutnya →', 'lesson', list[index + 1].id, true) : '<strong>Akhir daftar ' + level + '</strong>') + '</div>' : ''}
        <small>Jawaban dan catatan tersimpan di perangkat ini. Skor mengukur kecocokan dengan acuan segmen dan tidak dikonversi ke band IELTS.</small>
      </div>
    </div>
    <details><summary>Temukan lebih banyak video · sumber pilihan</summary><div class="yt-channels">${channels.map(([name, url, desc]) => '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(name) + '</strong><span>' + esc(desc) + '</span></a>').join('')}</div><p class="small muted">Pilih video dari kanal atau hasil pencarian, lalu salin link video ke kolom tambah video. Hanya video dengan izin embed yang dapat diputar di sini.</p></details>
    <details><summary>Riwayat segmen YouTube · ${saved.length}</summary>
      ${
        saved.length
          ? saved
              .slice()
              .reverse()
              .map(([key, n]) => {
                const [id, start, end] = key.split(':');
                const label = allVideos().find((v) => v.id === id)?.title || id;
                return `<div class="yt-history-row"><span>${esc(label)} · ${timeLabel(+start)}${end === 'end' ? '' : '–' + timeLabel(+end)}${n.completed ? ' · ✓' : ''}</span>${action(key === clipKey() ? 'Buka lagi' : 'Buka', 'history', key)}</div>`;
              })
              .join('')
          : '<p>Belum ada catatan.</p>'
      }
    </details>
  </section>`;
}
