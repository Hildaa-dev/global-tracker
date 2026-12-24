import { workspace } from '../../models/core/runtime.js';
import { checks, getWeek, priorities } from '../../models/core/store.js';
import { pct, roleBy } from '../../models/shared/ui.js';
import { taskTable } from '../plan/dashboard.js';
import { esc } from '../shared/dom.js';
import {
  action,
  badge,
  bar,
  empty,
  head,
  priorityBadge,
  sectionHead,
  selectOptions,
} from '../shared/ui.js';

function career() {
  const w = getWeek(),
    focus = roleBy(w.focusRole),
    r = roleBy(workspace.state.selectedRole),
    ready = r.readiness.filter(Boolean).length;
  return (
    head(
      'KARIER INTERNASIONAL',
      'Bangun kesiapan kerja global',
      'Ubah prioritas role, hubungkan skill dengan bukti nyata, dan siapkan lamaran.',
    ) +
    '<div class="card section between"><div><h2>Career Lab &amp; radar global</h2><p class="subtitle">Lowongan terkurasi, project briefs, skill map dan interview gym.</p></div>' +
    action('Buka Career Lab', 'cl-open', 'primary') +
    '</div>' +
    '<div class="card section between"><div><h2>Role fokus minggu ini</h2><p class="subtitle">' +
    esc(focus.name) +
    '</p></div>' +
    action('Ubah fokus', 'settings') +
    '</div>' +
    '<div class="grid career-grid section"><div class="card">' +
    sectionHead('Target role', 'Pilih untuk melihat detail.') +
    '<div class="role-list">' +
    workspace.state.roles
      .map(
        (x) =>
          '<button class="role-option ' +
          (r.id === x.id ? 'active' : '') +
          '" data-action="selectrole" data-id="' +
          esc(x.id) +
          '"><div>' +
          esc(x.name) +
          '<br><span>' +
          esc(x.priority) +
          ' · ' +
          pct(x.readiness.filter(Boolean).length, checks.length) +
          '% siap' +
          (x.id === focus.id ? ' · Fokus' : '') +
          '</span></div><span>›</span></button>',
      )
      .join('') +
    '</div><div style="margin-top:12px">' +
    action('+ Role', 'addrole', 'secondary') +
    '</div></div>' +
    '<div class="card role-detail"><div class="between"><div><h2>' +
    esc(r.name) +
    '</h2><p class="small muted">Hipotesis skill gap awal; sesuaikan dengan lowongan nyata.</p></div>' +
    priorityBadge(r.priority) +
    '</div><div><div class="between"><label>Kesiapan melamar</label><strong>' +
    ready +
    '/' +
    checks.length +
    '</strong></div>' +
    bar(ready, checks.length, 'blue') +
    '</div><div class="check-list">' +
    checks
      .map(
        (c, i) =>
          '<label class="check-label"><input class="check" type="checkbox" ' +
          (r.readiness[i] ? 'checked' : '') +
          ' data-role-check="' +
          i +
          '"> ' +
          esc(c) +
          '</label>',
      )
      .join('') +
    '</div><div class="form-grid"><div class="field span2"><label for="role-priority">Prioritas role</label><select id="role-priority" data-role-field="priority" aria-label="Prioritas role">' +
    selectOptions(priorities, r.priority) +
    '</select></div>' +
    [
      [
        'gap',
        'Skill gap & kompetensi yang dibutuhkan',
        'Catat persyaratan lowongan nyata dan gap yang perlu ditutup.',
      ],
      [
        'evidence',
        'Bukti proyek / pengalaman',
        'Tautan portofolio, demo, GitHub, case study atau metrik hasil.',
      ],
      ['cv', 'CV bahasa Inggris', 'Poin pencapaian, kata kunci dan bagian yang perlu disesuaikan.'],
      ['linkedin', 'LinkedIn', 'Headline, About, featured project, pembaruan berikutnya.'],
      [
        'interview',
        'Interview practice',
        'Pertanyaan, jawaban STAR, technical practice dan feedback.',
      ],
      [
        'compensation',
        'Target kompensasi internasional',
        'Contoh: USD …/bulan; gross/net, kontrak, benefit. Target pribadi, bukan estimasi pasar.',
      ],
      ['next', 'Langkah berikutnya', 'Deliverable konkret berikutnya.'],
    ]
      .map(
        ([k, l, p]) =>
          '<div class="field ' +
          (k === 'next' ? 'span2' : '') +
          '"><label for="role-' +
          k +
          '">' +
          l +
          '</label><textarea id="role-' +
          k +
          '" data-role-field="' +
          k +
          '" placeholder="' +
          esc(p) +
          '">' +
          esc(r[k]) +
          '</textarea></div>',
      )
      .join('') +
    '</div></div></div>' +
    '<div class="section">' +
    sectionHead(
      'Portofolio & bukti proyek',
      'Ubah skill menjadi artefak yang bisa ditunjukkan pada recruiter.',
      action('+ Proyek', 'addproject', 'primary'),
    ) +
    (workspace.state.projects.length
      ? '<div class="grid project-grid">' +
        workspace.state.projects
          .map(
            (p) =>
              '<div class="card project"><div class="between">' +
              badge(
                p.status,
                p.status === 'Selesai' ? 'teal' : p.status === 'Dikerjakan' ? 'blue' : '',
              ) +
              '<span class="small muted">' +
              esc(roleBy(p.role).name) +
              '</span></div><h3>' +
              esc(p.title) +
              '</h3><p>' +
              esc(p.description || 'Belum ada deskripsi') +
              '</p>' +
              (p.evidence
                ? '<div><label>Bukti</label>' + safeEvidence(p.evidence) + '</div>'
                : '') +
              (p.next
                ? '<div><label>Langkah berikutnya</label><p>' + esc(p.next) + '</p></div>'
                : '') +
              '<div class="project-actions">' +
              action('Edit proyek', 'editproject', 'secondary', p.id) +
              '</div></div>',
          )
          .join('') +
        '</div>'
      : '<div class="card">' +
        empty(
          'Belum ada proyek',
          'Tambahkan satu proyek kecil yang relevan dengan role fokus dan dokumentasikan hasilnya.',
        ) +
        '</div>') +
    '</div>' +
    taskTable('Karier')
  );
}

function safeEvidence(v) {
  const s = String(v).trim();
  if (/^https?:\/\/[^\s]+$/i.test(s))
    return '<a href="' + esc(s) + '" target="_blank" rel="noopener noreferrer">' + esc(s) + '</a>';
  return '<p>' + esc(v) + '</p>';
}

export { career };
