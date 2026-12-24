import { advice, topicAdvice } from '../../models/practice/resources.js';
import { wordCount } from '../../models/practice/scoring.js';
import {
  getSet,
  latestRubric,
  practiceAttempts,
  weakSkills,
} from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';
import { action, bar, empty, sectionHead } from '../shared/ui.js';
import { practiceSummary } from './components.js';
import { historyPanel } from './diagnostics.js';

function practiceRecords() {
  const stats = weakSkills();
  const recent = practiceAttempts()
    .slice()
    .sort((a, b) => b.time - a.time);
  return (
    practiceSummary() +
    '<div class="card section">' +
    sectionHead(
      'Analisis kemampuan',
      'Akurasi menggunakan percobaan terakhir tiap set. Set berbeda tingkat kesulitan, jadi jangan anggap sebagai band atau diagnosis pasti.',
    ) +
    (stats.length
      ? '<div class="practice-topics">' +
        stats
          .map(
            (x) =>
              '<div><div class="between"><strong>' +
              esc(x.skill) +
              '</strong><span>' +
              x.correct +
              '/' +
              x.total +
              ' · ' +
              Math.round(x.ratio * 100) +
              '%</span></div>' +
              bar(x.correct, x.total) +
              '<p>' +
              esc(advice[x.skill]) +
              '</p></div>',
          )
          .join('') +
        '</div>'
      : empty(
          'Belum ada hasil objektif',
          'Kerjakan satu set Grammar, Reading atau Listening untuk melihat kelemahan.',
        )) +
    ['Writing', 'Speaking']
      .map((skill) => {
        const a = latestRubric(skill);
        if (!a)
          return (
            '<p class="note" style="margin-top:10px">' +
            skill +
            ': belum ada penilaian rubrik. Selesaikan latihan lalu masukkan feedback assessor.</p>'
          );
        const valid = Object.entries(a.rubric)
          .filter(([k, v]) => v !== '' && v != null)
          .sort((a, b) => +a[1] - +b[1]);
        return (
          '<div class="note" style="margin-top:10px"><strong>' +
          skill +
          ' · rubrik terendah: ' +
          esc(valid[0][0]) +
          ' (' +
          esc(valid[0][1]) +
          ')</strong><p>' +
          esc(a.next || topicAdvice[valid[0][0]] || advice[skill]) +
          '</p><small>Sumber: ' +
          esc(a.source || 'Tidak disebutkan') +
          '</small></div>'
        );
      })
      .join('') +
    '</div><div class="card section">' +
    sectionHead('Riwayat semua percobaan', 'Bandingkan hasil set yang sama dari waktu ke waktu.') +
    (recent.length
      ? '<div class="road-week-list">' +
        recent
          .map((a) => {
            const s = getSet(a.set);
            return s
              ? '<div class="road-week"><div class="road-week-n">✓</div><div><small class="muted">' +
                  esc(a.date) +
                  ' · ' +
                  esc(s.skill) +
                  ' · ' +
                  esc(s.level) +
                  '</small><h3>' +
                  esc(s.title) +
                  '</h3><p>' +
                  (a.total
                    ? a.correct +
                      '/' +
                      a.total +
                      ' benar · ' +
                      Math.round((a.correct / a.total) * 100) +
                      '%'
                    : wordCount(a.text) + ' kata · respons tersimpan') +
                  '</p></div>' +
                  action('Lihat hasil', 'presult', 'secondary', a.id) +
                  '</div>'
              : '';
          })
          .join('') +
        '</div>'
      : empty('Belum ada percobaan', 'Mulai dari Easy untuk fondasi, lalu naik bertahap.')) +
    '</div>'
  );
}

function practiceHistory() {
  return practiceRecords() + historyPanel();
}

export { practiceHistory };
