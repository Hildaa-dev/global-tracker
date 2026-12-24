import { priorities, types } from '../../models/core/store.js';
import { field, numInput, roleOptions, selectField, textField } from '../shared/ui.js';

function renderSettingsFields(w) {
  return (
    '<div class="form-grid"><div class="field"><label for="f-target">Target jam per minggu</label>' +
    numInput('target', w.target, 10, 12, 0.5) +
    '<p class="small muted">Rentang awal: 10–12 jam.</p></div>' +
    field('Level English (estimasi)', 'level', w.level, 'B1') +
    field(
      'Fokus IELTS',
      'focusIELTS',
      w.focusIELTS,
      'Contoh: Task 2 dan grammar',
      'text',
      'span2',
    ) +
    '<div class="field span2"><label for="f-focusRole">Role fokus karier</label><select id="f-focusRole" name="focusRole">' +
    roleOptions(w.focusRole) +
    '</select></div><div class="note span2">Target waktu tidak mengubah durasi kegiatan otomatis. Sesuaikan rencana kegiatan agar total jam sesuai.</div></div>'
  );
}

function renderTaskModalFields(t) {
  return (
    '<div class="form-grid">' +
    field('Nama kegiatan', 'title', t.title, 'Contoh: Writing Task 2', 'text', 'span2') +
    selectField('Bagian', 'category', ['IELTS', 'Karier'], t.category) +
    selectField('Prioritas', 'priority', priorities, t.priority) +
    '<div class="field"><label for="f-plan">Rencana (jam)</label>' +
    numInput('plan', t.plan, 0, 168, 0.25) +
    '</div><div class="field"><label for="f-actual">Aktual (jam)</label>' +
    numInput('actual', t.actual, 0, 168, 0.25) +
    '</div><label class="check-label span2"><input class="check" type="checkbox" name="done" ' +
    (t.done ? 'checked' : '') +
    '/> Kegiatan selesai</label></div>'
  );
}

function renderLogModalFields(l) {
  return (
    '<div class="form-grid">' +
    field(
      'Judul atau sumber latihan',
      'title',
      l.title,
      'Contoh: Cambridge — Task 2',
      'text',
      'span2',
    ) +
    selectField('Jenis latihan', 'type', types, l.type) +
    field('Tanggal', 'date', l.date, '', 'date') +
    '<div class="field"><label for="f-minutes">Durasi (menit)</label>' +
    numInput('minutes', l.minutes, 0, 1440, 1) +
    '</div><div class="field"><label for="f-score">Band latihan (opsional)</label>' +
    numInput('score', l.score, 0, 9, 0.5) +
    '</div>' +
    textField(
      'Hasil / jawaban / tautan',
      'result',
      l.result,
      'Salin hasil latihan, jawaban, tautan dokumen, atau jumlah benar.',
      'span2',
    ) +
    textField(
      'Feedback & error log',
      'feedback',
      l.feedback,
      'Writing: task response, coherence, vocabulary, grammar. Grammar: kesalahan → koreksi → aturan.',
      'span2',
    ) +
    textField(
      'Perbaikan & latihan ulang',
      'next',
      l.next,
      'Satu langkah konkret, misalnya revisi introduction atau latihan tenses.',
      'span2',
    ) +
    '</div>'
  );
}

function renderProjectModalFields(p) {
  return (
    '<div class="form-grid">' +
    field('Nama proyek', 'title', p.title, 'Contoh: AI tutor prototype', 'text', 'span2') +
    '<div class="field"><label for="f-role">Role terkait</label><select name="role" id="f-role">' +
    roleOptions(p.role) +
    '</select></div>' +
    selectField('Status', 'status', ['Ide', 'Dikerjakan', 'Selesai', 'Ditunda'], p.status) +
    textField(
      'Masalah, solusi & hasil',
      'description',
      p.description,
      'Apa masalahnya? Solusinya? Hasil yang ingin dibuktikan?',
      'span2',
    ) +
    field(
      'Bukti (URL atau catatan)',
      'evidence',
      p.evidence,
      'Demo, GitHub, hasil pengujian, case study',
      'text',
      'span2',
    ) +
    textField('Langkah berikutnya', 'next', p.next, 'Deliverable berikutnya', 'span2') +
    '</div>'
  );
}

function renderAddRoleFields() {
  return (
    '<div class="form-stack">' +
    field('Nama role', 'name', '', 'Contoh: Product Operations Analyst') +
    textField('Skill gap awal', 'gap', '', 'Persyaratan yang perlu dipelajari') +
    '</div>'
  );
}

export {
  renderAddRoleFields,
  renderLogModalFields,
  renderProjectModalFields,
  renderSettingsFields,
  renderTaskModalFields,
};
