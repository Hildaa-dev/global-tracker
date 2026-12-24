import { nextMockCard, mockFeedback } from '../plan/band-targets.js';
import { scheduledWeek, nextMock } from '../../models/plan/band-targets.js';
import { practiceUI, workspace } from '../../models/core/runtime.js';
import { mockUrl, official } from '../../models/practice/diagnostics.js';
import { formats, mockDefault, mocks } from '../../models/practice/mock.js';
import { practiceState } from '../../models/practice/resources.js';
import { monday, range, shift, today } from '../../models/shared/date.js';
import { weeklyTasks } from '../plan/week.js';
import { esc } from '../shared/dom.js';
import { action, badge, field, selectField, textField } from '../shared/ui.js';
import { link } from './diagnostics.js';

function mockPanel() {
  const k =
      practiceUI.mockWeek ||
      nextMock(today(), practiceState().weeklyMocks || {})?.key ||
      workspace.week ||
      monday(),
    v = mockDefault(k),
    done = v.status === 'Selesai';
  const records = Object.entries(practiceState().weeklyMocks || {})
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 10);
  return (
    '<div class="card section gt-coach"><div class="between"><div><h2>Mock test dua mingguan</h2><p class="subtitle">Satu checkpoint setiap 14 hari · jadwal fleksibel.</p></div>' +
    badge(done ? 'Selesai' : 'Belum selesai', done ? 'teal' : 'blue') +
    '</div><div class="row">' +
    action('‹ 2 minggu', 'gt-mock-week', 'secondary', shift(k, -14)) +
    '<strong>' +
    esc(range(k)) +
    '</strong>' +
    action('2 minggu ›', 'gt-mock-week', 'secondary', shift(k, 14)) +
    action(
      'Mock berikutnya',
      'gt-mock-week',
      'link-button',
      nextMock(today(), practiceState().weeklyMocks || {})?.key || monday(),
    ) +
    '</div><div class="gt-coach-item"><h3>' +
    esc(scheduledWeek(k) ? v.format : 'Minggu latihan · mock opsional') +
    '</h3><p><strong>Jadwal:</strong> ' +
    esc(v.date) +
    ' · ' +
    esc(v.status) +
    '</p><p><strong>Sumber:</strong> ' +
    esc(v.source) +
    (v.set ? ' · ' + esc(v.set) : '') +
    '</p><p class="small muted">' +
    (v.format === formats[0]
      ? '45–90 menit termasuk review. Setelah diagnostic awal Jan–Feb: rotasi Listening, Grammar/Writing dan Reading; jangan memaksakan full mock saat fondasi belum stabil.'
      : 'Siapkan sekitar 2 jam 45 menit untuk empat skill, tambah 30–60 menit review. Gunakan sebagai pengganti sebagian blok IELTS, bukan tambahan di luar 10–12 jam.') +
    '</p>' +
    action('Atur jadwal / catat hasil', 'gt-mock-edit', 'primary', k) +
    (done
      ? '<p><strong>Hasil tercatat:</strong> L ' +
        esc(v.l || '—') +
        ' · R ' +
        esc(v.r || '—') +
        ' · W ' +
        esc(v.w || '—') +
        ' · S ' +
        esc(v.s || '—') +
        '</p>'
      : '') +
    (v.notes ? '<p>' + esc(v.notes) + '</p>' : '') +
    (v.next ? '<p><strong>Next:</strong> ' + esc(v.next) + '</p>' : '') +
    mockFeedback(v) +
    '</div><h3>Sumber mock terpercaya</h3><div class="row">' +
    link('British Council Academic', mockUrl) +
    link('IELTS official samples', official) +
    link('IDP practice tests', 'https://ielts.idp.com/prepare/practice-test') +
    '</div><p class="small muted">Cambridge: gunakan buku Academic yang lo punya, satu test baru setiap dua minggu. Soal di bank Global Track original, bukan salinan buku. Hasil mock dicatat manual; Writing/Speaking perlu feedback penilai.</p></div><div class="card section"><h2>Riwayat mock</h2>' +
    (records.length
      ? records
          .map(
            ([key, x]) =>
              '<div class="gt-coach-item"><div class="between"><strong>' +
              esc(range(key)) +
              '</strong>' +
              badge(x.status || 'Direncanakan', x.status === 'Selesai' ? 'teal' : 'blue') +
              '</div><p>' +
              esc(x.date || '') +
              ' · ' +
              esc(x.source || '') +
              ' ' +
              esc(x.set || '') +
              '</p>' +
              action('Lihat / edit', 'gt-mock-week', 'secondary', key) +
              '</div>',
          )
          .join('')
      : '<p class="muted">Belum ada catatan. Buka jadwal mock berikutnya.</p>') +
    '</div>'
  );
}

function weeklyMockSection() {
  return (
    weeklyTasks() +
    '<div class="card section gt-coach">' +
    nextMockCard() +
    '<p class="small muted">Gantikan sebagian waktu IELTS dengan mock dan review, bukan menambah beban.</p></div>'
  );
}

function renderMockEditFields(v) {
  return (
    '<div class="form-grid">' +
    field('Tanggal', 'date', v.date, '', 'date') +
    selectField('Format', 'format', formats, v.format) +
    selectField('Sumber', 'source', mocks, v.source, 'span2') +
    field('Buku/Test/section', 'set', v.set, 'Cambridge 18 Test 1 / Listening', 'text', 'span2') +
    selectField('Status', 'status', ['Direncanakan', 'Selesai', 'Dijadwalkan ulang'], v.status) +
    field('Durasi aktual (menit)', 'duration', v.duration, 'Mis. 60', 'number') +
    field('Listening (raw/40 atau band)', 'l', v.l, 'Mis. 30/40') +
    field('Reading (raw/40 atau band)', 'r', v.r, 'Mis. 32/40') +
    field('Writing (hasil penilai)', 'w', v.w, 'Mis. 6.5 / tutor') +
    field('Speaking (hasil penilai)', 's', v.s, 'Mis. 7 / tutor') +
    textField(
      'Catatan hasil & sumber skor',
      'notes',
      v.notes,
      'Kesalahan, feedback, sumber penilaian',
      'span2',
    ) +
    textField('Fokus berikutnya', 'next', v.next, 'Pilih satu skill / topik', 'span2') +
    '<p class="small muted span2">Overall dihitung hanya jika empat band valid; raw /40 tidak dikonversi. Riwayat lama tetap tersimpan. Catat jam aktual di jadwal seperti biasa.</p></div>'
  );
}

export { mockPanel, renderMockEditFields, weeklyMockSection };
