import { scholarshipUI } from '../../models/core/runtime.js';
import { dailyDay, dailySafeMs } from '../../models/daily/log.js';
import { adaptiveStore } from '../../models/practice/adaptive.js';
import { wordCount } from '../../models/practice/scoring.js';
import {
  scholarshipState,
  shAreas,
  shDays,
  shEssay,
  shFit,
  shFocus,
  shNames,
  shPct,
  shSections,
  shStages,
  shWeights,
} from '../../models/scholarships/hub.js';
import { monday, shift, today } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { esc } from '../shared/dom.js';
import { action, badge, bar, field, option, selectField, textField } from '../shared/ui.js';

const shBtn = (label, a, id = '', style = 'secondary') => action(label, 'sh-' + a, style, id);

const shLink = (url, label = 'Buka sumber') =>
  /^https:\/\//i.test(url || '')
    ? '<a class="secondary" target="_blank" rel="noopener noreferrer" href="' +
      esc(url) +
      '">' +
      label +
      '</a>'
    : '';

function shWhen(d) {
  if (!d) return 'Deadline belum dicek';
  const n = shDays(d);
  return (
    esc(d) + ' · ' + (n === 0 ? 'hari ini' : n < 0 ? 'lewat ' + -n + ' hari' : n + ' hari lagi')
  );
}

function shCard(k, x) {
  const d = scholarshipState(),
    a = d.apps.find((a) => a.id === x.app),
    req = d.req.filter((t) => t.app === x.id),
    pct = shPct(req),
    fit = shFit(x);
  let extra = '';
  if (k === 'apps')
    extra =
      '<p>' +
      esc([x.route, x.uni, x.major, x.year].filter(Boolean).join(' · ')) +
      '</p><p>' +
      esc(x.eligible) +
      ' · Prioritas ' +
      esc(x.priority) +
      ' · Kecocokan ' +
      (fit == null ? 'belum dinilai' : fit + '/100') +
      '</p><strong>Kesiapan ' +
      (pct == null ? 'belum diatur' : pct + '%') +
      '</strong>' +
      bar(pct || 0, 100) +
      '<small>Terakhir dicek ' +
      esc(x.checked || '—') +
      '</small>';
  if (k === 'essays')
    extra =
      '<p>' +
      wordCount(x.draft || '') +
      ' kata · ' +
      shEssay.filter((_, i) => x['step' + i]).length +
      '/9 tahap · ' +
      esc(d.stories.find((z) => z.id === x.story)?.name || '') +
      '</p>' +
      (x.versions || [])
        .map(
          (v, i) =>
            '<details class="gt5-detail"><summary>Bandingkan draf ' +
            esc(v.date) +
            ' · v' +
            (x.versions.length - i) +
            '</summary><div class="shgrid shpad"><div><strong>Sebelumnya</strong><p>' +
            esc(v.text) +
            '</p><small>' +
            esc(v.notes) +
            '</small></div><div><strong>Sekarang</strong><p>' +
            esc(x.draft) +
            '</p></div></div></details>',
        )
        .join('');
  if (k === 'req' && x.doc)
    extra =
      '<p>Dokumen · ' + esc(d.docs.find((z) => z.id === x.doc)?.name || 'Tautkan ulang') + '</p>';
  return (
    '<article class="gt-coach-item"><div class="between"><h3>' +
    esc(x.name) +
    '</h3>' +
    badge(x.stage || 'Cerita', x.stage === 'Selesai' ? 'teal' : 'blue') +
    '</div>' +
    (a ? '<small>' + esc(a.name + ' · ' + (a.uni || a.route)) + '</small>' : '') +
    extra +
    (x.date || k === 'apps'
      ? '<strong>' + (k === 'road' ? esc(x.date) : shWhen(x.date)) + ' ' + esc(x.zone) + '</strong>'
      : '') +
    (x.notes ? '<p>' + esc(x.notes) + '</p>' : '') +
    (x.next ? '<p class="note">' + esc(x.next) + '</p>' : '') +
    '<div class="row">' +
    shBtn('Edit', 'edit', k + '|' + x.id) +
    (k === 'apps' ? shBtn('Cek syarat', 'pick', x.id, 'primary') : '') +
    shLink(x.source) +
    '</div></article>'
  );
}

function shHub() {
  const d = scholarshipState(),
    f = shFocus(),
    apps = d.apps.filter(
      (x) => scholarshipUI.shFilter === 'all' || x.id === scholarshipUI.shFilter,
    ),
    visible = (k) =>
      d[k].filter(
        (x) => scholarshipUI.shFilter === 'all' || !x.app || x.app === scholarshipUI.shFilter,
      );
  const grid = (k, xs) =>
    '<div class="shgrid">' +
    (xs.map((x) => shCard(k, x)).join('') || '<p>Belum ada entri. Tambah saat siap.</p>') +
    '</div>';
  const heading = (k, label) =>
    '<div class="between"><h2>' +
    label +
    '</h2>' +
    shBtn('+ Tambah', 'edit', k + '|', 'primary') +
    '</div>';
  let content = '';
  if (scholarshipUI.shView === 'Ringkasan') {
    const rs = visible('req');
    content =
      '<section class="shhero"><div class="overline">LANGKAH BERIKUTNYA · SEMUA PROGRAM</div><h2>' +
      esc(f?.x.next || f?.x.name || 'Tinjau pilihan program') +
      '</h2>' +
      (f
        ? '<p>' +
          esc(f.x.name) +
          ' · ' +
          (f.k === 'road' ? 'Rencana bulan ini' : shWhen(f.x.date)) +
          '</p>' +
          shBtn('Buka rencana', 'edit', f.k + '|' + f.x.id, 'primary')
        : '') +
      '</section><h2>Kesiapan aplikasi</h2><p>Persentase dari checklist aktif. Sesuaikan syarat awal dengan panduan tiap kampus. Nilai ini tidak memprediksi peluang lolos.</p><div class="shmetrics">' +
      shAreas
        .map((k) => {
          const p = shPct(rs.filter((x) => x.area === k));
          return (
            '<div>' +
            esc(k) +
            '<strong>' +
            (p == null ? '—' : p + '%') +
            '</strong>' +
            bar(p || 0, 100) +
            '</div>'
          );
        })
        .join('') +
      '</div>' +
      grid('apps', apps);
  } else if (scholarshipUI.shView === 'Program') {
    content =
      heading('apps', 'Perbandingan program') +
      shCompare() +
      '<div class="row">' +
      shBtn('Bobot kecocokan', 'weights') +
      '</div>' +
      grid(
        'apps',
        apps.slice().sort((a, b) => (shFit(b) ?? -1) - (shFit(a) ?? -1)),
      ) +
      heading('req', 'Checklist persyaratan') +
      '<p>Ini daftar awal pribadi. Pilih Tidak berlaku untuk syarat yang tidak diminta.</p>' +
      grid('req', visible('req'));
  } else {
    const k = Object.keys(shNames).find((k) => shNames[k] === scholarshipUI.shView);
    content =
      heading(k, scholarshipUI.shView) +
      (k === 'road'
        ? '<p>Jadwal pribadi 2027. Sesuaikan dengan deadline resmi tiap program.</p>'
        : '') +
      grid(
        k,
        visible(k)
          .slice()
          .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')),
      );
  }
  return (
    '<div class="sh8"><div class="between"><div><div class="overline">STUDI LANJUT</div><h1>Beasiswa S2</h1></div>' +
    shBtn('Catat sesi', 'log') +
    '</div><div class="row shnav">' +
    shSections
      .map((x) => shBtn(x, 'view', x, scholarshipUI.shView === x ? 'primary' : 'secondary'))
      .join('') +
    '</div><label>Filter program<select id="shfilter">' +
    option('all', scholarshipUI.shFilter, 'Semua program') +
    d.apps
      .map((a) =>
        option(a.id, scholarshipUI.shFilter, a.name + ' · ' + (a.uni || a.route || a.year)),
      )
      .join('') +
    '</select></label>' +
    content +
    '</div>'
  );
}

function shWeekly() {
  const d = scholarshipState(),
    f = shFocus(),
    cats = ['IELTS', 'Beasiswa', 'Karier'],
    hours = d.hours,
    total = hours.reduce((a, b) => a + b, 0);
  const weekRows = Array.from(
    {
      length: 7,
    },
    (_, i) => dailyDay(shift(monday(), i)).sessions,
  ).flat();
  return (
    '<section class="card section sh8"><div class="between"><h2>Alokasi minggu ini · ' +
    fmt(total) +
    ' jam</h2>' +
    shBtn('Atur waktu', 'hours') +
    '</div><div class="shmetrics">' +
    cats
      .map((c, i) => {
        const h =
          weekRows.filter((r) => r.category === c).reduce((a, x) => a + dailySafeMs(x), 0) /
          3600000;
        return (
          '<div>' +
          c +
          '<strong>' +
          fmt(h) +
          ' / ' +
          fmt(hours[i]) +
          ' jam</strong>' +
          bar(h, hours[i] || 1) +
          '</div>'
        );
      })
      .join('') +
    '</div><div class="between"><div><div class="overline">BEASISWA</div><p>' +
    esc(f?.x.next || f?.x.name || 'Cek daftar program') +
    '</p></div><div class="row">' +
    shBtn('Buka beasiswa', 'open', '', 'primary') +
    shBtn('Catat sesi', 'log') +
    '</div></div></section>'
  );
}

function shMission(m) {
  const f = shFocus(),
    urgent = f && f.k !== 'road' && f.x.date && shDays(f.x.date) >= 0 && shDays(f.x.date) <= 21;
  const career = !urgent && [2, 4].includes(new Date().getDay());
  const d = adaptiveStore().days[today()],
    title = career
      ? 'Karier · perbaiki satu bukti proyek'
      : 'Beasiswa · ' + (f?.x.next || f?.x.name || 'Cek satu program');
  return (
    '<div class="g7task">' +
    action(
      d.done.sh8 ? '✓ Selesai' : 'Tandai',
      'g7done',
      d.done.sh8 ? 'primary' : 'secondary',
      'sh8',
    ) +
    '<div>' +
    esc(title) +
    '<small>' +
    [5, 15, 30][m] +
    ' menit</small></div>' +
    shBtn('Buka', career ? 'career' : 'open') +
    '</div>'
  );
}

function shCompare() {
  const d = scholarshipState(),
    apps = d.apps.filter((a) => a.stage !== 'Arsip');
  const cols = [
    ['Jalur', 'route'],
    ['Bidang', 'major'],
    ['Intake', 'year'],
    ['Kelayakan', 'eligible'],
    ['Persyaratan', 'criteria'],
    ['IELTS', 'ielts'],
    ['Pendanaan', 'funding'],
    ['Pulang dan izin kerja', 'stay'],
    ['Deadline', 'date'],
    ['Zona waktu', 'zone'],
    ['Diverifikasi', 'checked'],
    ['Berikutnya', 'next'],
  ];
  return (
    '<details class="gt5-detail"><summary>Bandingkan semua program aktif</summary><div class="table-wrap"><table class="shcompare"><thead><tr><th>Kriteria</th>' +
    apps.map((a) => '<th>' + esc(a.name) + '<br>' + esc(a.uni) + '</th>').join('') +
    '</tr></thead><tbody>' +
    cols
      .map(
        ([title, k]) =>
          '<tr><th>' +
          title +
          '</th>' +
          apps.map((a) => '<td>' + esc(a[k] || 'Belum diisi') + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table></div></details>'
  );
}

function renderScholarshipFields(data, k, o) {
  const f = (l, key, t = 'text') => field(l, key, o[key] || '', '', t),
    txt = (l, key) => textField(l, key, o[key] || ''),
    sel = (l, key, opts) => selectField(l, key, opts, o[key] || opts[0]);
  let body = f(k === 'apps' ? 'Beasiswa / program' : 'Judul', 'name');
  if (!['apps', 'road', 'stories'].includes(k))
    body +=
      '<label>Untuk program<select name="app"><option value="">Semua program</option>' +
      data.apps.map((a) => option(a.id, o.app, a.name + ' · ' + (a.uni || a.route))).join('') +
      '</select></label>';
  if (k === 'apps')
    body +=
      f('Jalur', 'route') +
      f('Universitas / konsorsium', 'uni') +
      f('Jurusan', 'major') +
      f('Intake', 'year') +
      sel('Prioritas', 'priority', ['Tinggi', 'Menengah', 'Rendah']) +
      sel('Tahap', 'stage', [
        'Riset',
        'Siapkan berkas',
        'Dikirim',
        'Wawancara',
        'Diterima',
        'Ditolak',
        'Arsip',
      ]) +
      sel('Kelayakan', 'eligible', ['Belum dicek', 'Perlu konfirmasi', 'Sesuai', 'Tidak sesuai']) +
      txt('Syarat akademik dan pengalaman', 'criteria') +
      f('IELTS overall dan per skill', 'ielts') +
      txt('Cakupan dana dan biaya tersisa', 'funding') +
      txt('Aturan pulang dan peluang kerja setelah studi', 'stay') +
      f('Terakhir dicek', 'checked', 'date') +
      '<details class="gt5-detail"><summary>Nilai kecocokan · 1 rendah, 5 tinggi</summary><div class="form-stack shpad">' +
      Object.keys(shWeights)
        .map((key) => sel(key, key, ['', '1', '2', '3', '4', '5']))
        .join('') +
      '</div></details>';
  if (k === 'req')
    body +=
      sel('Kategori', 'area', shAreas) +
      '<label>Dokumen terkait<select name="doc"><option value="">Belum ditautkan</option>' +
      data.docs.map((x) => option(x.id, o.doc, x.name)).join('') +
      '</select></label>';
  if (k === 'docs')
    body +=
      f('Versi / bahasa', 'version') +
      f('Penerbit atau pemberi rekomendasi', 'owner') +
      '<small>Simpan tautan privat saja. Catatan dan link ikut backup JSON.</small>';
  if (k === 'stories')
    body +=
      txt('Situasi dan tanggung jawab', 'context') +
      txt('Tindakan pribadi', 'work') +
      txt('Hasil dan bukti nyata', 'impact') +
      txt('Refleksi dan relevansi', 'lesson');
  if (k === 'labs')
    body +=
      f('Profesor, lab dan universitas', 'prof') +
      f('Minat riset', 'interest') +
      txt('Paper dan temuan', 'papers') +
      txt('Kesesuaian proposal', 'fit') +
      txt('Draf email', 'mail') +
      f('Tanggal kontak', 'contact', 'date') +
      txt('Respons pembimbing', 'reply');
  if (k === 'interviews')
    body += txt('Pertanyaan', 'question') + txt('Jawaban dan contoh', 'answer');
  if (k === 'essays')
    body +=
      txt('Pertanyaan dan kriteria', 'prompt') +
      f('Batas kata', 'limit', 'number') +
      '<label>Cerita terkait<select name="story"><option value="">Pilih cerita</option>' +
      data.stories.map((x) => option(x.id, o.story, x.name)).join('') +
      '</select></label>' +
      txt('Naskah bahasa Inggris', 'draft') +
      '<small id="shwords">' +
      wordCount(o.draft || '') +
      ' kata</small>' +
      shEssay
        .map(
          (x, i) =>
            '<label><input type="checkbox" name="step' +
            i +
            '" ' +
            (o['step' + i] ? 'checked' : '') +
            '> ' +
            x +
            '</label>',
        )
        .join('');
  if (!['stories', 'apps'].includes(k)) body += sel('Status', 'stage', shStages);
  if (k !== 'stories')
    body +=
      f(
        k === 'road'
          ? 'Tanggal rencana'
          : k === 'labs'
            ? 'Follow-up'
            : k === 'apps'
              ? 'Deadline resmi beasiswa'
              : 'Tenggat',
        'date',
        'date',
      ) + f('Jam dan zona waktu', 'zone');
  body +=
    f('Link HTTPS', 'source', 'url') +
    txt('Catatan / feedback', 'notes') +
    f('Langkah berikutnya', 'next');
  return body;
}

function renderShEditFields(body) {
  return '<div class="form-stack">' + body + '</div>';
}

function renderScholarshipAllocationFields(labels, h, d) {
  return (
    '<div class="form-stack">' +
    labels
      .map((l, i) =>
        field(l, 'n' + i, h ? d.hours[i] : d.weights[l], '', 'number').replace(
          'type="number"',
          'type="number" min="0" step="0.5"',
        ),
      )
      .join('') +
    '</div>'
  );
}

function renderScholarshipSessionFields() {
  return (
    '<div class="form-stack">' +
    field('Aktivitas', 'title', '', 'Contoh: revisi CV akademik') +
    field('Menit yang belum masuk timer', 'min', '', '', 'number') +
    selectField('Alokasi utama', 'category', ['Beasiswa', 'IELTS', 'Karier'], 'Beasiswa') +
    '<p>Tujuan tambahan · waktu tetap dihitung sekali</p>' +
    ['IELTS', 'Beasiswa', 'Karier']
      .map((x) => '<label><input type="checkbox" name="' + x + '"> ' + x + '</label>')
      .join('') +
    textField('Hasil', 'notes', '') +
    '</div>'
  );
}

export {
  renderScholarshipAllocationFields,
  renderScholarshipSessionFields,
  renderScholarshipFields,
  renderShEditFields,
  shBtn,
  shHub,
  shMission,
  shWeekly,
};
