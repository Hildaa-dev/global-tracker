import { preferredVoice, shVoices } from '../../models/listening/playback.js';
import { practiceWithDrafts } from '../practice/packs.js';
import { shBtn } from '../scholarships/hub.js';
import { option } from '../shared/ui.js';

function practiceBank() {
  return (
    '<details class="card section gt5-detail"><summary>Listening · Bandingkan tiga aksen</summary><div class="gt5-detail-body"><p>Dengarkan pengumuman yang sama dalam tiga suara AI. Jam berapa workshop akhirnya dimulai? Apa yang perlu dibawa dan di mana titik temunya?</p><div class="row">' +
    shVoices.map((v, i) => shBtn(v, 'clip', String(i))).join('') +
    shBtn('Hentikan', 'stop') +
    '</div><span id="shAudioStatus" role="status"></span><details class="gt5-detail"><summary>Cek jawaban</summary><p>10.30 · laptop · di luar perpustakaan. Pukul sembilan adalah jadwal awal.</p></details></div></details>' +
    practiceWithDrafts()
  );
}

function shOptions() {
  const choice = preferredVoice();
  const vs = (window.speechSynthesis?.getVoices() || []).filter((v) => /^en[-_]/i.test(v.lang));
  return (
    option('', choice, 'Otomatis · variasi aksen') +
    vs.map((v) => option(v.voiceURI, choice, v.name + ' · ' + v.lang)).join('')
  );
}

function shAudioControls() {
  return (
    '<div class="row shsound"><label>Suara perangkat<select id="shVoice">' +
    shOptions() +
    '</select></label>' +
    shBtn('Coba suara', 'preview') +
    '</div>'
  );
}

function audioHtml(s, d) {
  return `<div class="listening-intro"><div><strong>Listening</strong><p>Tekan Putar di soal mana pun untuk mendengar ${s.recordings?.length ? 'rekaman kelompoknya' : 'seluruh rekaman'}. Audio memakai suara sintetis.</p>
 <small id="audio-status" role="status">${Number(d.plays || 0)} kali diputar</small></div>
 <details><summary>Atur suara</summary>${shAudioControls()}</details></div>`;
}
export { audioHtml, practiceBank, shOptions };
