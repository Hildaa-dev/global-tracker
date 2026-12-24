import {
  analyzeMock,
  dimensions,
  latestMock,
  latestScoredMock,
  monthTarget,
  nextMock,
  overall,
  targets,
} from '../../models/plan/band-targets.js';
import { roadmapState } from '../../models/plan/roadmap.js';
import { practiceState } from '../../models/practice/resources.js';
import { today, parseDate } from '../../models/shared/date.js';
import { esc } from '../shared/dom.js';
import { action, badge } from '../shared/ui.js';

const format = (date) =>
  parseDate(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const band = (n) => (n === null ? '—' : n.toFixed(1));
const records = () => practiceState().weeklyMocks || {};
const coachLink = (label, tab, primary = false) =>
  '<button type="button" class="' +
  (primary ? 'primary' : 'secondary') +
  '" data-tab="' +
  tab +
  '">' +
  esc(label) +
  '</button>';
export function mockFeedback(record) {
  if (record.status !== 'Selesai') return '';
  const a = analyzeMock(record);
  return (
    '<section class="v14-feedback"><h3>Evaluasi terhadap target bulanan</h3><p>Overall ' +
    band(a.overall) +
    ' / ' +
    band(a.target) +
    ' target · skor dari catatan lo.</p>' +
    '<div class="v14-skill-grid">' +
    a.rows
      .map(
        (r) =>
          '<div><strong>' +
          esc(r.name) +
          '</strong><span>' +
          band(r.score) +
          ' / ' +
          band(r.goal) +
          '</span><small>' +
          (r.gap === null
            ? 'Band belum tercatat'
            : r.gap > 0
              ? 'Gap ' + band(r.gap)
              : 'Target tercapai') +
          '</small></div>',
      )
      .join('') +
    '</div>' +
    (a.weak.length
      ? '<h4>Prioritas dua minggu ke depan</h4><ol>' +
        a.weak
          .slice(0, 2)
          .map((r) => '<li><strong>' + esc(r.name) + '</strong> — ' + esc(r.action) + '</li>')
          .join('') +
        '</ol>'
      : '<p>' +
        (a.missing.length
          ? 'Lengkapi diagnostic sebelum menetapkan prioritas berdasarkan semua skill.'
          : 'Pertahankan target pada mock baru; ulang kesalahan dan jangan menurunkan waktu latihan.') +
        '</p>') +
    (a.missing.length
      ? '<p class="small muted">Belum ada band: ' +
        a.missing.map((r) => r.name).join(', ') +
        '. Masukkan band berdasarkan tabel konversi resmi untuk set yang dipakai atau feedback penilai. Raw /40 tidak ditebak.</p>'
      : '') +
    '<p class="small muted">Saran ini berbasis gap skor, bukan diagnosis jenis kesalahan. Gunakan catatan lo untuk menentukan topik detail. Writing/Speaking perlu penilai yang kompeten.</p>' +
    coachLink('Buka Ruang IELTS', 'lab9') +
    '</section>'
  );
}
export function nextMockCard() {
  const next = nextMock(today(), records(), roadmapState().examDate);
  if (!next)
    return '<p class="muted">Seluruh mock terjadwal sudah selesai atau melewati tanggal ujian.</p>';
  return (
    '<div class="v14-next"><div><span class="overline">CHECKPOINT · 14 HARI</span><h3>' +
    esc(format(next.date)) +
    '</h3><p class="small muted">' +
    (next.overdue ? next.overdue + ' mock sebelumnya belum dicatat. ' : '') +
    'Gunakan test baru, lalu catat band dan kesalahan.</p></div>' +
    action('Jadwal & hasil', 'gt-mock-open', 'primary', next.key) +
    '</div>'
  );
}
export function focusCard() {
  const [goal, focus] = monthTarget(today());
  const last = latestScoredMock(records());
  const weak = last && analyzeMock(last).weak[0];
  return (
    '<section class="card section v14-start"><div class="overline">MULAI DARI SINI</div><h2>' +
    (weak ? 'Fokus: ' + esc(weak.name) : 'Bangun fondasi, lalu ukur hasilnya') +
    '</h2><p>' +
    esc(weak?.action || focus) +
    ' · Checkpoint target bulan ini: ' +
    band(overall(goal)) +
    '</p><div class="v14-flow"><div><strong>Belajar</strong><p>Latihan harian dan review.</p></div><div><strong>Ukur</strong><p>Mock setiap 14 hari.</p></div><div><strong>Perbaiki</strong><p>Review gap dan ulang topik.</p></div></div><div class="row">' +
    coachLink('Mulai belajar', 'lab9', true) +
    coachLink('Roadmap ke band 8.0', 'roadmap') +
    '</div>' +
    nextMockCard() +
    '</section>'
  );
}
export function monthlyBandPanel() {
  const actual = records();
  return (
    '<section class="card section v14-road"><h2>Target bulanan & hasil mock</h2><p class="subtitle">EF SET: 43/100 (B1), Listening 34 (A2), Reading 52 (B2), Writing dan Speaking belum diukur. Ini target stretch, bukan prediksi atau konversi dari EF SET.</p>' +
    nextMockCard() +
    '<div class="v14-table-wrap"><table class="v14-table"><thead><tr><th>Bulan</th>' +
    dimensions.map((d) => '<th>' + d + '</th>').join('') +
    '<th>Overall</th><th>Aktual mock</th><th>Prioritas</th></tr></thead><tbody>' +
    targets
      .map(([goal, focus], i) => {
        const month = '2027-' + String(i + 1).padStart(2, '0');
        const last = latestMock(actual, month);
        const evaluation = last ? analyzeMock(last) : null;
        const score = evaluation?.overall ?? null;
        return (
          '<tr><th>' +
          parseDate(month + '-01').toLocaleDateString('id-ID', { month: 'short' }) +
          '</th>' +
          goal
            .map(
              (g, j) =>
                '<td><strong>' +
                band(g) +
                '</strong>' +
                (evaluation
                  ? '<small class="v14-actual">Aktual ' +
                    band(evaluation.rows[j].score) +
                    '</small>'
                  : '') +
                '</td>',
            )
            .join('') +
          '<td><strong>' +
          band(overall(goal)) +
          '</strong></td><td>' +
          (score === null ? '—' : badge(band(score), score >= overall(goal) ? 'teal' : 'blue')) +
          '</td><td>' +
          esc(focus) +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table></div><p class="small muted">Angka tebal adalah target. Aktual: full mock selesai terakhir di bulan tersebut dengan keempat band valid. Januari: ukur keempat skill dulu dan kalibrasi target; 8.0 Oktober tidak dijamin. Jika selisih bertahan ≥1 band selama dua mock, evaluasi waktu belajar, kualitas feedback dan tanggal tes.</p></section>'
  );
}
