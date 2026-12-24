import { stopwatch, workspace } from '../../models/core/runtime.js';
import {
  dailyActive,
  dailyClockText,
  dailyDay,
  dailyDuration,
  dailyFind,
  dailyHint,
  dailyKinds,
  dailyMs,
  dailySafeMs,
  dailyStore,
  dailyStreak,
  dailyWeekMs,
} from '../../models/daily/log.js';
import { monday, parseDate, shift, today } from '../../models/shared/date.js';
import { fmt } from '../../models/shared/values.js';
import { weeklyTrainingSection } from '../plan/training.js';
import { $, esc } from '../shared/dom.js';
import { action, badge, bar, field, selectField, textField } from '../shared/ui.js';

function updateDailyStats() {
  const chip = $('#gt-daily-active'),
    m = stopwatch.session;
  if (chip) {
    chip.hidden = !m;
    if (m) chip.textContent = '⏱ ' + dailyClockText(m.ms);
  }
  const clock = $('#gtd-clock');
  if (clock) clock.textContent = dailyClockText(m?.ms || 0);
  const active = $('#gtd-today-duration');
  if (active) active.textContent = dailyDuration(dailyMs(today()));
  const pctEl = $('#gtd-today-pct'),
    target = dailyStore().settings.target;
  const pct = Math.min(100, Math.floor((dailyMs(today()) / (target * 60000)) * 100));
  if (pctEl) pctEl.textContent = pct + '%';
  const barEl = $('#gtd-today-bar');
  if (barEl) barEl.style.width = pct + '%';
  const streak = $('#gtd-live-streak');
  if (streak) streak.textContent = dailyStreak().current + ' hari';
  const weekEl = $('#gtd-week-live');
  if (weekEl) weekEl.textContent = fmt(dailyWeekMs() / 3600000) + ' jam';
  const status = $('#gtd-status'),
    hint = $('#gtd-hint');
  if (status) {
    const active = dailyActive(today());
    status.innerHTML = badge(
      active ? 'Langkah nyata tercatat' : 'Belum mencapai checkpoint',
      active ? 'teal' : 'amber',
    );
    if (active && hint)
      hint.textContent = 'Good job. Lo sudah menyelesaikan satu checkpoint nyata hari ini.';
  }
  document.querySelectorAll('[data-gtd-session]').forEach((el) => {
    const [date, id] = el.dataset.gtdSession.split('|'),
      s = dailyFind(date, id);
    if (s) el.textContent = dailyDuration(dailySafeMs(s));
  });
}

function dailyNotificationStatus() {
  if (typeof Notification === 'undefined')
    return 'Notifikasi sistem tidak tersedia pada browser ini. Reminder di dalam website tetap aktif.';
  return Notification.permission === 'granted'
    ? 'Izin notifikasi sistem aktif saat website berjalan.'
    : Notification.permission === 'denied'
      ? 'Izin browser ditolak; ubah lewat pengaturan situs untuk mengaktifkannya.'
      : 'Notifikasi sistem belum diizinkan.';
}

function dailyTodayCard() {
  const d = today(),
    st = dailyStore().settings,
    ms = dailyMs(d),
    pct = Math.min(100, Math.floor((ms / (st.target * 60000)) * 100)),
    streak = dailyStreak(),
    hint = dailyHint(),
    active = dailyActive(d);
  return (
    '<div class="card section gt-daily-today"><div class="between"><div><div class="overline">DAILY LOG</div><h2>Progress hari ini</h2></div>' +
    '<span id="gtd-status">' +
    badge(
      active ? 'Langkah nyata tercatat' : 'Belum mencapai checkpoint',
      active ? 'teal' : 'amber',
    ) +
    '</span>' +
    '</div><div class="gt-daily-metrics"><div><label>Belajar tercatat</label><strong id="gtd-today-duration">' +
    esc(dailyDuration(ms)) +
    '</strong></div><div><label>Target ' +
    st.target +
    ' menit</label><strong id="gtd-today-pct">' +
    pct +
    '%</strong><div class="gt-daily-track"><span id="gtd-today-bar" style="width:' +
    pct +
    '%"></span></div></div><div><label>Streak saat ini</label><strong id="gtd-live-streak">' +
    streak.current +
    ' hari</strong></div></div><p class="small muted">Target harian menunjukkan waktu yang tercatat, bukan kenaikan band. Streak: ≥5 menit atau refleksi dengan langkah nyata terkonfirmasi.</p>' +
    (active
      ? '<p class="note" id="gtd-hint">Good job. Lo sudah menyelesaikan satu checkpoint nyata hari ini.</p>'
      : '<p class="note" id="gtd-hint"><strong>Kejar satu langkah kecil · ' +
        esc(hint.skill) +
        ':</strong> ' +
        esc(hint.text) +
        '</p>') +
    (workspace.tab === 'daily'
      ? ''
      : '<div class="row">' +
        action('Buka Daily Log', 'daily-open', 'primary') +
        action('Mulai timer', 'daily-start', 'secondary') +
        '</div>') +
    '</div>'
  );
}

function dailyView() {
  const date = stopwatch.selectedDay || today(),
    d = dailyDay(date),
    st = dailyStore().settings,
    stats = dailyStreak(),
    ms = dailyMs(date),
    weekMs = dailyWeekMs(),
    targetWeek = workspace.state.weeks[monday()]?.target || 11;
  const recent = Array.from(
      {
        length: 7,
      },
      (_, i) => shift(today(), i - 6),
    ),
    allDays = Object.keys(dailyStore().days).filter((k) => k <= today()),
    allMs = allDays.reduce((a, k) => a + dailyMs(k), 0);
  const area = {
    IELTS: 0,
    Karier: 0,
    Beasiswa: 0,
  };
  for (const session of d.sessions)
    area[session.category] = (area[session.category] || 0) + dailySafeMs(session);
  const bySkill = {};
  for (const k of allDays)
    for (const session of dailyDay(k).sessions) {
      bySkill[session.skill] = (bySkill[session.skill] || 0) + dailySafeMs(session);
    }
  const max = Math.max(st.target * 60000, ...recent.map(dailyMs)),
    logs = d.sessions.slice().sort((a, b) => b.createdAt - a.createdAt);
  return (
    '<div class="page-head"><div><div class="overline">GLOBAL TRACK · DAILY LOG</div><h1>Catat langkah kecil hari ini.</h1><p class="subtitle">Belajar di aplikasi tercatat otomatis selama timer latihan berjalan. Stopwatch manual untuk buku, proyek, kursus, atau persiapan karier.</p></div>' +
    action('Atur target & reminder', 'daily-settings', 'secondary') +
    '</div>' +
    dailyTodayCard() +
    '<div class="card section gt-daily-timer"><div class="between"><div><h2>Stopwatch belajar</h2><p class="subtitle">' +
    (stopwatch.session
      ? esc(stopwatch.session.meta.title) + ' · ' + esc(stopwatch.session.meta.skill)
      : 'Belajar apa hari ini?') +
    '</p></div><strong id="gtd-clock" class="gt-daily-clock">' +
    dailyClockText(stopwatch.session?.ms || 0) +
    '</strong></div><div class="row">' +
    (stopwatch.session
      ? '<button type="button" id="gt6-toggle" class="secondary" data-action="timer-toggle">' +
        (stopwatch.session.paused ? 'Lanjutkan' : 'Jeda') +
        '</button>' +
        action('Stop & catat hasil', 'daily-stop', 'primary')
      : action('Mulai sesi', 'daily-start', 'primary')) +
    action('Catat waktu manual', 'daily-add', 'secondary', date) +
    '</div><small id="gt6-status" aria-live="polite"></small><small class="muted">Stopwatch tetap berjalan saat pindah menu atau mengerjakan soal. Countdown soal terpisah; durasi Daily Log tidak dobel. Klik link eksternal saat stopwatch aktif untuk mencatat waktu referensi saat kembali. Pindah tab biasa, keluar atau refresh menjeda sesi. Klik Lanjutkan di atas. Ketika stopwatch dijeda, Daily Log tidak menambah durasi dari countdown. Aktivitas di luar situs bisa dicatat manual.</small></div>' +
    '<div class="card section"><div class="between"><div><h2>Ritme 7 hari terakhir</h2><p class="subtitle">Total minggu ini dibanding target gabungan IELTS + karier.</p></div><div><strong id="gtd-week-live">' +
    fmt(weekMs / 3600000) +
    ' jam</strong> / ' +
    fmt(targetWeek) +
    ' jam</div></div><div class="gt-daily-chart">' +
    recent
      .map(
        (k) =>
          '<button class="gt-daily-chart-day" data-action="daily-date" data-id="' +
          k +
          '" title="' +
          k +
          ' · ' +
          esc(dailyDuration(dailyMs(k))) +
          '"><span>' +
          Math.round(dailyMs(k) / 60000) +
          'm</span><div class="gt-daily-chart-track"><i style="height:' +
          Math.max(dailyMs(k) ? 5 : 0, Math.round((dailyMs(k) / max) * 100)) +
          '%"></i></div><small>' +
          esc(
            parseDate(k).toLocaleDateString('id-ID', {
              weekday: 'short',
            }),
          ) +
          '</small><span class="gt-daily-dot ' +
          (dailyActive(k) ? 'active' : '') +
          '"></span></button>',
      )
      .join('') +
    '</div><div class="gt-daily-metrics"><div><label>Streak terbaik</label><strong>' +
    stats.best +
    ' hari</strong></div><div><label>Hari aktif</label><strong>' +
    stats.total +
    '</strong></div><div><label>Total sejak fitur aktif</label><strong>' +
    fmt(allMs / 3600000) +
    ' jam</strong></div></div></div>' +
    '<div class="card section"><div class="between"><div><h2>Skill yang sudah dilatih</h2><p class="subtitle">Durasi akumulasi sejak fitur Daily Log diaktifkan. Waktu tidak otomatis berarti proficiency.</p></div>' +
    action('Lihat hasil & kelemahan', 'daily-history', 'secondary') +
    '</div>' +
    (Object.keys(bySkill).length
      ? Object.entries(bySkill)
          .sort((a, b) => b[1] - a[1])
          .map(
            ([k, v]) =>
              '<div class="gt-coach-item"><div class="between"><strong>' +
              esc(k) +
              '</strong><span>' +
              fmt(v / 60000) +
              ' menit</span></div>' +
              bar(v, allMs) +
              '</div>',
          )
          .join('')
      : '<p class="muted">Belum ada waktu yang tercatat.</p>') +
    '</div>' +
    '<div class="card section"><div class="between"><h2>Daily log · ' +
    esc(date) +
    '</h2><div class="row">' +
    action('‹', 'daily-date', 'secondary', shift(date, -1)) +
    (date < today() ? action('›', 'daily-date', 'secondary', shift(date, 1)) : '') +
    action('Hari ini', 'daily-date', 'link-button', today()) +
    '</div></div><p><strong>Total: ' +
    dailyDuration(ms) +
    '</strong> · IELTS ' +
    fmt(area.IELTS / 60000) +
    ' menit · Karier ' +
    fmt(area.Karier / 60000) +
    ' menit · Beasiswa ' +
    fmt(area.Beasiswa / 60000) +
    ' menit</p><div class="row">' +
    action('Tulis refleksi', 'daily-reflect', 'primary', date) +
    action('Tambah sesi manual', 'daily-add', 'secondary', date) +
    '</div>' +
    (d.reflection
      ? '<div class="gt-coach-item"><strong>Yang gue dapat</strong><p>' +
        esc(d.reflection) +
        '</p>' +
        (d.next ? '<strong>Langkah berikutnya</strong><p>' + esc(d.next) + '</p>' : '') +
        '</div>'
      : '<p class="muted">Belum ada refleksi. Tulis 1 hal yang dipahami atau diselesaikan.</p>') +
    (logs.length
      ? logs
          .map(
            (s) =>
              '<div class="gt-coach-item"><div class="between"><div><strong>' +
              esc(s.title) +
              '</strong><p class="small muted">' +
              esc(s.category) +
              ' · ' +
              esc(s.skill) +
              ' · ' +
              esc(
                s.source === 'practice'
                  ? 'Timer latihan'
                  : s.source === 'stopwatch'
                    ? 'Stopwatch'
                    : 'Durasi manual',
              ) +
              '</p></div><strong data-gtd-session="' +
              esc(date + '|' + s.id) +
              '">' +
              dailyDuration(dailySafeMs(s)) +
              '</strong></div>' +
              (s.note ? '<p>' + esc(s.note) + '</p>' : '') +
              action(
                s.note ? 'Edit catatan' : 'Catat yang dipelajari',
                'daily-session',
                'secondary',
                date + '|' + s.id,
              ) +
              '</div>',
          )
          .join('')
      : '<p class="muted">Belum ada sesi pada hari ini.</p>') +
    '</div><div class="card section"><h2>Reminder · ' +
    esc(st.time) +
    '</h2><p>' +
    esc(dailyNotificationStatus()) +
    '</p><p class="small muted">Reminder bersyarat hanya berjalan saat website aktif/terbuka kembali; bukan background push saat website tertutup. Catatan dan streak disimpan di perangkat ini, ikut ekspor backup.</p><div class="row">' +
    action('Izinkan notifikasi browser', 'daily-notify', 'secondary') +
    action('Ubah reminder', 'daily-settings', 'secondary') +
    '</div></div>'
  );
}

function weeklyWithDailyLog() {
  return dailyTodayCard() + weeklyTrainingSection();
}

function renderDailySessionModalContent(s) {
  return (
    '<div class="form-stack">' +
    (s
      ? '<p><strong>' +
        esc(s.title) +
        '</strong> · ' +
        dailyDuration(dailySafeMs(s)) +
        ' · ' +
        esc(s.skill) +
        '</p>'
      : selectField('Area', 'category', ['IELTS', 'Beasiswa', 'Karier'], 'IELTS') +
        selectField('Skill / kegiatan', 'skill', dailyKinds, 'Grammar') +
        field('Judul kegiatan', 'title', '', 'Contoh: revisi artikel dan agreement') +
        field('Durasi (menit)', 'minutes', '', 'Contoh: 20', 'number') +
        '<p class="small muted">Catat hanya waktu belajar yang belum dicatat timer agar tidak dobel.</p>') +
    textField(
      'Apa yang lo pelajari?',
      'note',
      s?.note || '',
      'Contoh: memahami bedanya since dan for, membuat 3 contoh.',
    ) +
    '</div>'
  );
}

function renderDailyReflectionFields(day) {
  return (
    '<div class="form-stack">' +
    textField(
      'Apa yang lo dapat hari ini?',
      'reflection',
      day.reflection || '',
      'Contoh: memperbaiki 3 error, memahami 1 passage, menyelesaikan revisi portfolio.',
    ) +
    textField(
      'Langkah kecil berikutnya',
      'next',
      day.next || '',
      'Contoh: 5 soal grammar + review.',
    ) +
    '<label class="check-label"><input class="check" type="checkbox" name="completed" ' +
    (day.completed ? 'checked' : '') +
    '> Gue menyelesaikan langkah belajar nyata hari ini.</label><p class="small muted">Streak bertambah jika minimal 5 menit tercatat atau ada refleksi dengan langkah nyata yang lo konfirmasi.</p></div>'
  );
}

function renderDailySettingsFields(st) {
  return (
    '<div class="form-stack">' +
    field('Target minimum harian (menit)', 'target', st.target, '15', 'number') +
    field('Waktu reminder lokal', 'time', st.time, '20:00', 'time') +
    '<label class="check-label"><input class="check" type="checkbox" name="enabled" ' +
    (st.enabled ? 'checked' : '') +
    '> Ingatkan kalau belum ada aktivitas bermakna.</label><p class="small muted">Reminder dicek saat website terbuka atau dibuka lagi. Notifikasi sistem memerlukan izin browser dan tidak dijamin saat tab tertutup.</p></div>'
  );
}

function renderStartSessionFields() {
  return (
    '<div class="form-stack">' +
    selectField('Area', 'category', ['IELTS', 'Beasiswa', 'Karier'], 'IELTS') +
    selectField('Skill / kegiatan', 'skill', dailyKinds, 'Grammar') +
    field('Apa yang akan dipelajari?', 'title', '', 'Contoh: review grammar Cambridge') +
    '<p class="small muted">Timer tetap berjalan di semua menu dan latihan selama situs terlihat. Buka link belajar dari sini dan konfirmasi durasinya saat kembali. Pindah tab biasa menjeda sesi.</p></div>'
  );
}

export {
  dailyView,
  renderDailyReflectionFields,
  renderDailySessionModalContent,
  renderDailySettingsFields,
  renderStartSessionFields,
  updateDailyStats,
  weeklyWithDailyLog,
};
