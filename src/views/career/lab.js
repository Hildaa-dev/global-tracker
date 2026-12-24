import {
  CAREER_DATE,
  CL,
  INTERVIEW,
  PROJECTS,
  SPRINTS,
  careerTracks,
  clAllJobs,
  clJob,
  clJobState,
  clTrack,
} from '../../models/career/lab.js';
import { careerFilters, practiceUI, workspace } from '../../models/core/runtime.js';
import { esc } from '../shared/dom.js';
import {
  action,
  badge,
  bar,
  empty,
  field,
  head,
  option,
  selectField,
  textField,
} from '../shared/ui.js';

function linkOut(url, label) {
  if (!/^https?:\/\//.test(url || '')) return '';
  return (
    '<a class="cl-link" target="_blank" rel="noopener noreferrer" href="' +
    esc(url) +
    '">' +
    esc(label) +
    '</a>'
  );
}

function clEntryJob(j) {
  let a = clJobState(j.id);
  let good = j.elig === 'Worldwide' || j.elig === 'Remote Indonesia';
  return (
    '<article class="card cl-job"><div class="between">' +
    badge(j.status, j.status.includes('Laman resmi') ? 'teal' : 'amber') +
    badge(j.elig, j.elig === 'Geo-restricted' ? 'red' : good ? 'blue' : 'amber') +
    '</div><h3>' +
    esc(j.name) +
    '</h3><p class="small muted">' +
    esc(j.company) +
    ' · ' +
    esc(j.region) +
    ' · ' +
    esc(clTrack(j.track)) +
    '</p><p class="cl-pay">' +
    esc(j.pay) +
    '</p><p class="small">' +
    esc(j.fit) +
    ' · ' +
    esc(
      j.target === 'above'
        ? 'Angka iklan berpotensi >Rp40 jt (cek jam, lokasi; bukan offer)'
        : 'Gaji target belum terkonfirmasi',
    ) +
    '</p><div class="cl-job-note"><strong>Skill yang dicari</strong><p>' +
    esc(j.skills) +
    '</p><strong>Catatan eligibility</strong><p>' +
    esc(j.note) +
    '</p><small>' +
    esc(j.source || 'Ditambahkan sendiri') +
    '</small></div><p class="small muted">Status lamaran: ' +
    esc(a.stage) +
    '</p><div class="row">' +
    linkOut(j.li, 'LinkedIn') +
    linkOut(j.url, 'Sumber / apply') +
    action('Catat / simpan', 'cl-job', 'secondary', j.id) +
    '</div></article>'
  );
}

function careerLab() {
  CL();
  return (
    head(
      'KARIER INTERNASIONAL',
      'Career Lab · Rp40 juta+',
      'Bukti skill dari lowongan global → portofolio → interview → aplikasi.',
    ) +
    '<div class="card cl-hero section"><div><h2>Fokus: Learning × Tech × AI</h2><p>Jalur utama: EdTech AI / learning analytics. Jalur kedua: AI automation/technical operations. Technical author sebagai bridge; full-stack dan Web3 sebagai stretch.</p></div><div><strong>Rp40 jt+</strong><p>Target gross/bulan. Asumsi perencanaan, bukan kurs aktual: Rp17.000/USD ≈ US$2.353/bulan; Rp20.000/EUR ≈ €2.000/bulan. Untuk contractor, cek jam berbayar, pajak, cuti, asuransi, benefit, dan exchange rate saat offer.</p></div></div>' +
    '<div class="road-nav cl-nav">' +
    [
      ['radar', 'Radar lowongan'],
      ['skills', 'Skill map'],
      ['projects', 'Project briefs'],
      ['interview', 'Interview gym'],
      ['sprint', 'Sprint & pendidikan'],
    ]
      .map(
        ([id, l]) =>
          '<button class="' +
          (practiceUI.careerTab === id ? 'active' : '') +
          '" data-action="cl-tab" data-id="' +
          id +
          '">' +
          l +
          '</button>',
      )
      .join('') +
    '</div>' +
    {
      radar: clRadar,
      skills: clSkills,
      projects: clProjects,
      interview: clInterviewPage,
      sprint: clSprint,
    }[practiceUI.careerTab]()
  );
}

function clSelector(label, id, values, v) {
  return (
    '<div class="field"><label for="' +
    id +
    '">' +
    label +
    '</label><select id="' +
    id +
    '" data-cl-filter="' +
    id +
    '">' +
    values.map(([x, l]) => option(x, v, l)).join('') +
    '</select></div>'
  );
}

const trackOptions = () => [['Semua', 'Semua role'], ...careerTracks.map((t) => [t.id, t.name])];

function clRadar() {
  const all = clAllJobs(),
    list = all.filter(
      (j) =>
        (careerFilters.clFilter === 'Semua' || careerFilters.clFilter === j.track) &&
        ((careerFilters.clGeo === 'Radar' &&
          !j.status.startsWith('Benchmark') &&
          j.elig !== 'Geo-restricted') ||
          careerFilters.clGeo === 'Semua' ||
          (careerFilters.clGeo === 'Eligible' &&
            ['Worldwide', 'Remote Indonesia'].includes(j.elig)) ||
          (careerFilters.clGeo === 'Confirmed' &&
            j.status.includes('Laman resmi') &&
            ['Worldwide', 'Remote Indonesia'].includes(j.elig)) ||
          (careerFilters.clGeo === 'Saved' && clJobState(j.id).stage !== 'Belum disimpan') ||
          careerFilters.clGeo === j.elig),
    );
  return (
    '<div class="card section"><div class="between"><div><h2>Radar lowongan · ' +
    CAREER_DATE +
    '</h2><p class="subtitle">Snapshot LinkedIn + cross-check careers page. Lowongan dapat tutup kapan saja; recheck sumber sebelum apply. Perusahaan non-Indonesia saja.</p></div>' +
    action('+ Lowongan manual', 'cl-addjob', 'primary') +
    '</div><div class="note">Update mingguan dikirim lewat ChatGPT setiap Senin pagi WIB. Tambahkan hasil update yang cocok dengan + Lowongan manual. Site tidak melakukan scraping live atau melamar otomatis.</div><div class="cl-filters">' +
    clSelector('Role', 'cl-role', trackOptions(), careerFilters.clFilter) +
    clSelector(
      'Eligibility / status',
      'cl-geo',
      [
        ['Radar', 'Radar awal · eligible / cek Indonesia'],
        ['Semua', 'Semua · termasuk benchmark'],
        ['Confirmed', 'Worldwide/Indonesia + laman resmi'],
        ['Eligible', 'Worldwide/Indonesia (status bervariasi)'],
        ['Konfirmasi Indonesia', 'Perlu konfirmasi Indonesia'],
        ['Geo-restricted', 'Benchmark wilayah terbatas'],
        ['Saved', 'Tracker lamaran'],
      ],
      careerFilters.clGeo,
    ) +
    '</div><p class="small muted">Remote Eropa/EMEA/APAC ≠ remote dari Indonesia. Angka kompensasi di iklan tidak menjamin penawaran dan kontrak dari Indonesia.</p></div><div class="cl-grid">' +
    list.map(clEntryJob).join('') +
    '</div>' +
    (list.length ? '' : empty('Belum ada hasil', 'Ubah filter atau tambahkan lowongan manual.')) +
    '<div class="card section"><h2>Live search shortcuts</h2><p>Jalankan pencarian ini di LinkedIn, filter pekerjaan remote dan urutkan terbaru. Cek negara dan halaman resmi; jangan hanya percaya label lokasi.</p><div class="row">' +
    [
      'Learning Designer',
      'AI Automation Specialist',
      'Technical Author',
      'Technical Support Engineer',
      'Product Operations Analyst',
      'React Python Full Stack',
      'Web3 Developer',
    ]
      .map((q) =>
        linkOut(
          'https://www.linkedin.com/jobs/search/?keywords=' +
            encodeURIComponent(q + ' remote worldwide') +
            '&f_WT=2&f_TPR=r604800',
          q,
        ),
      )
      .join('') +
    '</div></div>'
  );
}

function clSkills() {
  return (
    '<div class="card section"><h2>Skill map berdasarkan sampel lowongan remote</h2><p class="subtitle">Tandai hanya jika bisa menunjukkan bukti. Prioritas adalah rekomendasi mentor, bukan skor hiring otomatis.</p></div><div class="cl-grid">' +
    careerTracks
      .map(
        (t) =>
          '<article class="card cl-project"><div class="between">' +
          badge(t.priority, t.priority === 'Utama' ? 'teal' : 'blue') +
          '<span>' +
          t.skills.filter((_, i) => CL().skills[t.id + '-' + i]).length +
          '/' +
          t.skills.length +
          ' terbukti</span></div><h3>' +
          esc(t.name) +
          '</h3><p>' +
          esc(t.fit) +
          '</p>' +
          bar(t.skills.filter((_, i) => CL().skills[t.id + '-' + i]).length, t.skills.length) +
          '<div class="check-list">' +
          t.skills
            .map(
              (s, i) =>
                '<label class="check-label"><input type="checkbox" class="check" data-clskill="' +
                t.id +
                '-' +
                i +
                '" ' +
                (CL().skills[t.id + '-' + i] ? 'checked' : '') +
                '>' +
                esc(s) +
                '</label>',
            )
            .join('') +
          '</div><p><strong>Bukti:</strong> ' +
          esc(t.proof) +
          '</p><details><summary>Lowongan acuan LinkedIn</summary>' +
          t.jobs
            .map((id) => {
              const j = clJob(id);
              return j
                ? '<p>' +
                    linkOut(j.li, j.company + ' · ' + j.name) +
                    ' <small>' +
                    esc(j.status) +
                    '</small></p>'
                : '';
            })
            .join('') +
          '</details></article>',
      )
      .join('') +
    '</div>'
  );
}

function clProjects() {
  const list = PROJECTS.filter(
    (p) => careerFilters.clProject === 'Semua' || p.track === careerFilters.clProject,
  );
  return (
    '<div class="card section"><h2>Project briefs · build untuk employer</h2><p class="subtitle">Mulai satu flagship, bukan tujuh proyek sekaligus. Referensi adalah contoh pembelajaran; hasil portfolio harus karya lo sendiri.</p>' +
    clSelector('Filter role', 'cl-proj', trackOptions(), careerFilters.clProject) +
    '</div><div class="cl-grid">' +
    list
      .map(
        (p) =>
          '<article class="card cl-project"><div class="between">' +
          badge(clTrack(p.track), 'blue') +
          '<small>' +
          esc(p.time) +
          '</small></div><h3>' +
          esc(p.title) +
          '</h3><p>' +
          esc(p.problem) +
          '</p><p><strong>Stack:</strong> ' +
          esc(p.stack) +
          '</p><h4>Definition of done</h4><ul>' +
          p.deliver.map((d) => '<li>' + esc(d) + '</li>').join('') +
          '</ul><p><strong>Metric / validasi:</strong> ' +
          esc(p.metric) +
          '</p><div class="note"><strong>Mulai di sesi berikut:</strong> ' +
          esc(p.first) +
          '</div><div class="row">' +
          p.links.map(([l, u]) => linkOut(u, l)).join('') +
          '</div>' +
          action(
            CL().projectIds[p.id] &&
              workspace.state.projects.some((x) => x.id === CL().projectIds[p.id])
              ? 'Buka proyek tracker'
              : 'Tambahkan ke tracker',
            'cl-project',
            'primary',
            p.id,
          ) +
          '</article>',
      )
      .join('') +
    '</div>'
  );
}

function clInterviewPage() {
  let filtered = INTERVIEW.map((v, i) => ({
      v,
      i,
    })).filter(
      (x) =>
        careerFilters.clInterview === 'Semua' ||
        x.v[0] === careerFilters.clInterview ||
        x.v[0] === 'all',
    ),
    logs = CL().interviews;
  return (
    '<div class="card section"><h2>Interview gym · ' +
    INTERVIEW.length +
    ' pertanyaan</h2><p class="subtitle">Jawab dalam English tanpa melihat panduan dulu. Catat jawaban, bukti STAR, feedback dan skor self-assessment (1–5). Ini latihan, bukan penilaian hiring otomatis.</p><div class="cl-filters">' +
    clSelector('Track', 'cl-int', trackOptions(), careerFilters.clInterview) +
    '<div><label>Latihan tersimpan</label><strong>' +
    Object.keys(logs).length +
    ' / ' +
    INTERVIEW.length +
    '</strong></div></div><p class="small muted">Untuk perusahaan yang melarang AI pada proses seleksi (mis. Canonical), gunakan latihan ini untuk belajar saja; tulis jawaban aplikasi sendiri.</p></div><div class="cl-grid">' +
    filtered
      .map(
        ({ v, i }) =>
          '<article class="card cl-project"><div class="between">' +
          badge(v[1], 'blue') +
          '<small>' +
          esc(v[4]) +
          '</small></div><h3>' +
          esc(v[2]) +
          '</h3><details><summary>Rubrik / petunjuk (buka setelah menjawab)</summary><p>' +
          esc(v[3]) +
          '</p></details>' +
          (logs[i]
            ? '<div class="note">Tercatat · rating ' +
              esc(logs[i].rating || '—') +
              '/5 · ' +
              esc(logs[i].date) +
              '<p>' +
              esc(logs[i].next || '') +
              '</p></div>'
            : '') +
          action(
            logs[i] ? 'Review jawaban' : 'Mulai latihan',
            'cl-interview',
            'primary',
            String(i),
          ) +
          '</article>',
      )
      .join('') +
    '</div>'
  );
}

function clSprint() {
  return (
    '<div class="card section"><h2>Sprint 2027 · IELTS tetap prioritas</h2><p>Alokasi normal 11 jam/minggu: IELTS 7,5–8 jam · karier 3–3,5 jam. Fase ujian: IELTS 9–10 jam · karier 1–2 jam. Sesuaikan dengan kapasitas mengajar dan burnout; jangan gandakan jadwal.</p><div class="cl-grid"><div class="note"><strong>Weekly career rhythm (3,5 jam)</strong><p>2 jam build · 45 menit interview/English · 30 menit job radar · 15 menit review CV/portfolio.</p></div><div class="note"><strong>Gate sebelum apply</strong><p>Lokasi eligible, 2 bukti utama, CV tailored, 60–90 detik pitch, English written response, salary dan overlap cocok.</p></div></div></div><div class="card section"><h2>Roadmap output</h2>' +
    SPRINTS.map(
      ([period, title, body]) =>
        '<div class="cl-sprint"><div><small>' +
        esc(period) +
        '</small><h3>' +
        esc(title) +
        '</h3></div><p>' +
        esc(body) +
        '</p></div>',
    ).join('') +
    '</div><div class="card section"><h2>Checkpoint pendidikan</h2><p>Jangan mengejar sertifikasi hanya karena populer. Pilih yang menghasilkan artefak dan mendukung aplikasi S2: learning science/AI, data analytics dan satu produk deployable. Pakai review bulanan di Roadmap IELTS untuk mengukur English; buat shortlist program dan tulis statement of purpose setelah bukti proyek ada.</p>' +
    action('Kembali ke tracker karier', 'cl-career', 'secondary') +
    '</div>'
  );
}

function renderClJobModalFields(a) {
  return (
    '<div class="form-stack">' +
    selectField(
      'Status',
      'stage',
      [
        'Belum disimpan',
        'Watchlist',
        'Verifikasi eligibility',
        'Siap apply',
        'Applied',
        'Interview',
        'Offer',
        'Ditutup / ditolak',
      ],
      a.stage,
    ) +
    textField(
      'Catatan / requirement yang masih kurang',
      'note',
      a.note,
      'Jangan tulis data sensitif recruiter.',
    ) +
    textField('Next step', 'next', a.next, 'Misal: cek kontrak remote Indonesia dan salary range') +
    '</div>'
  );
}

function renderClAddJobFields() {
  return (
    '<div class="form-grid">' +
    field('Role', 'name', '', 'Position title', 'text', 'span2') +
    field('Perusahaan non-Indonesia', 'company') +
    field('Negara / region', 'region') +
    '<div class="field"><label for="f-track">Track</label><select id="f-track" name="track">' +
    careerTracks.map((t) => option(t.id, 'learn', t.name)).join('') +
    '</select></div>' +
    selectField(
      'Eligibility',
      'elig',
      ['Worldwide', 'Remote Indonesia', 'Konfirmasi Indonesia', 'Geo-restricted'],
      'Konfirmasi Indonesia',
    ) +
    field('Tanggal cek / status', 'status', 'Manual · belum diverifikasi', '', 'text', 'span2') +
    field('Gaji (asli)', 'pay', 'Tidak diungkap') +
    selectField('Range > target?', 'target', ['unknown', 'above'], 'unknown') +
    field('LinkedIn URL', 'li', '', 'https://...', 'url', 'span2') +
    field('Career page resmi', 'url', '', 'https://...', 'url', 'span2') +
    textField('Skill / requirements', 'skills', '', '', 'span2') +
    textField('Catatan lokasi, jam, kontrak, status', 'note', '', '', 'span2') +
    '</div>'
  );
}

function renderClInterviewModalFields(q, a) {
  return (
    '<div class="form-stack"><div class="note"><strong>' +
    esc(q[2]) +
    '</strong><p>Target ' +
    esc(q[4]) +
    ' · jawab dengan kata-kata sendiri.</p></div>' +
    textField(
      'Jawaban English / transcript',
      'answer',
      a.answer || '',
      'STAR, examples, technical reasoning',
    ) +
    '<details><summary>Rubrik setelah jawab</summary><p>' +
    esc(q[3]) +
    '</p></details>' +
    selectField('Self-rating', 'rating', ['', '1', '2', '3', '4', '5'], a.rating || '') +
    textField(
      'Feedback',
      'feedback',
      a.feedback || '',
      'Apa yang kurang? Masukkan feedback tutor/ChatGPT jika ada.',
    ) +
    textField('Next drill', 'next', a.next || '', 'Satu skill yang perlu diulang') +
    '</div>'
  );
}

export {
  careerLab,
  linkOut,
  renderClAddJobFields,
  renderClInterviewModalFields,
  renderClJobModalFields,
};
