import { practiceSelection } from '../../models/core/runtime.js';
import { exercises } from '../../models/practice/lessons.js';
import { PRACTICE_RES, practiceSkills, practiceState } from '../../models/practice/resources.js';
import { esc } from '../shared/dom.js';
import { action, badge, empty, sectionHead, selectOptions } from '../shared/ui.js';

function communityHtml() {
  return '<div class="card section"><h2>Rekomendasi komunitas · target 8.0</h2><p class="subtitle">Riset sampel posting publik r/IELTS (2025–2026) dan kanal YouTube, 23 Desember 2026. Sumber independen, bukan jaminan skor; TikTok tidak dapat ditelusuri dan tidak ada peringkat lintas platform yang terverifikasi.</p><div class="study-recs"><article><strong>1 · Cambridge + timed practice</strong><p>Gunakan buku asli yang sudah dimiliki. Kerjakan tanpa membuka kunci, lalu tandai paraphrase dan distractor. Sisakan edisi baru untuk mock.</p></article><article><strong>2 · IELTS Liz + IELTS Advantage</strong><p>Pelajari tipe soal dan struktur, tulis esai sendiri, cek rubrik resmi, revisi. Jangan hafalkan jawaban atau menganggap video sebagai rubrik resmi.</p></article><article><strong>3 · E2 IELTS + British Council</strong><p>Simulasi format tes dan latihan audio asli; sesuai baseline A2, awali audio A2–B1, kemudian tingkatkan durasi dan kompleksitas.</p></article></div><p class="small muted">Testimoni bersifat self-reported, tidak mengukur keberhasilan metode secara kausal. Prioritaskan sumber resmi untuk aturan, rubrik dan penilaian.</p></div>';
}

function resources() {
  const group = (title, keys) =>
    '<details class="gt5-detail"><summary>' +
    esc(title) +
    ' · ' +
    keys.length +
    ' materi</summary><div class="gt6-library">' +
    keys.map((k) => action(k, 'gt6-topic', 'secondary', k)).join('') +
    '</div></details>';
  return (
    '<div class="card section"><h2>Pustaka materi ringkas</h2><p class="subtitle">Pelajari satu konsep, coba contoh, lalu cek pemahaman. Bisa dibuka ulang tanpa mengerjakan soal.</p>' +
    group('Grammar', Object.keys(exercises)) +
    group('Reading', [
      'True/False/Not Given',
      'Matching headings',
      'Matching information',
      'Evidence & paraphrase',
      'Completion & spelling',
      'Inference & main idea',
    ]) +
    group('Listening', [
      'Distractors & corrections',
      'Numbers, time & spelling',
      'Listening comprehension',
      'Completion & spelling',
      'Inference & main idea',
    ]) +
    '</div>' +
    practiceResources()
  );
}

function practiceResources() {
  const filtered = PRACTICE_RES.map((r, i) => ({
    r,
    i,
  })).filter(
    ({ r, i }) =>
      (practiceSelection.resourceType === 'Semua' ||
        (practiceSelection.resourceType === 'Disimpan'
          ? practiceState().saved.includes(i)
          : r[1] === practiceSelection.resourceType)) &&
      (practiceSelection.resourceSkill === 'Semua' ||
        r[0] === practiceSelection.resourceSkill.toLowerCase() ||
        r[0] === 'all'),
  );
  return (
    '<div class="page-head"><div><div class="overline">PUSTAKA BELAJAR</div><h1>Referensi IELTS & English</h1><p class="subtitle">Sumber penerbit resmi dan organisasi pendidikan tepercaya · diperiksa 23 Desember 2026.</p></div>' +
    action('Buka latihan', 'gopractice') +
    '</div>' +
    communityHtml() +
    '<div class="card section"><h2>Mulai dari prioritas B1 lo</h2><p class="subtitle">Grammar: B1–B2 Grammar dan English Grammar in Use. Listening: A2 lalu B1. Gunakan koleksi Cambridge yang sudah lo miliki, sisakan paket baru untuk mock akhir.</p><div class="row" style="margin-top:12px">' +
    action('Grammar', 'resjump', 'secondary', 'Grammar') +
    action('Listening', 'resjump', 'secondary', 'Listening') +
    action('Mock resmi', 'resjump', 'secondary', 'Semua') +
    '</div></div><div class="card section">' +
    sectionHead(
      'Koleksi sumber',
      'Filter berdasarkan jenis dan skill. Simpan yang ingin digunakan kembali.',
    ) +
    '<div class="practice-filters"><div class="field"><label for="resource-type">Jenis</label><select id="resource-type" data-rfilter="type">' +
    selectOptions(
      ['Semua', 'Buku', 'Website', 'YouTube', 'Komunitas', 'Disimpan'],
      practiceSelection.resourceType,
    ) +
    '</select></div><div class="field"><label for="resource-skill">Skill</label><select id="resource-skill" data-rfilter="skill">' +
    selectOptions(['Semua', ...practiceSkills], practiceSelection.resourceSkill) +
    '</select></div></div><div class="practice-grid">' +
    filtered
      .map(
        ({ r, i }) =>
          '<article class="practice-card resource-card"><div class="between">' +
          badge(r[1], 'blue') +
          badge(r[5], r[5] === 'Gratis' ? 'teal' : 'amber') +
          '</div><h3>' +
          esc(r[2]) +
          '</h3><p class="small muted">' +
          esc(r[3]) +
          ' · ' +
          esc(r[4]) +
          '</p><p>' +
          esc(r[6]) +
          '</p><div class="row" style="margin-top:auto"><a class="primary resource-link" href="' +
          esc(r[7]) +
          '" target="_blank" rel="noopener noreferrer">Buka sumber</a>' +
          action(
            practiceState().saved.includes(i) ? 'Tersimpan ✓' : 'Simpan',
            'ressave',
            'secondary',
            String(i),
          ) +
          '</div></article>',
      )
      .join('') +
    '</div>' +
    (filtered.length
      ? ''
      : empty('Belum ada referensi', 'Ubah filter atau simpan sumber dari koleksi.')) +
    '</div><p class="small muted">Akses, judul edisi, dan paket penyedia dapat berubah. Site menautkan sumber asli; tidak menyalin soal berhak cipta.</p>'
  );
}

export { communityHtml, resources };
