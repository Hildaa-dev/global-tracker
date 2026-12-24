import { practiceSelection, practiceUI } from '../../models/core/runtime.js';
import { page } from '../../models/plan/training.js';
import { BANK, isVisibleSet } from '../../models/practice/bank.js';
import { filtered } from '../../models/practice/packs.js';
import { practiceSkills, practiceState } from '../../models/practice/resources.js';
import { latestSet } from '../../models/practice/session.js';
import { esc } from '../shared/dom.js';
import { action, badge, sectionHead, selectOptions } from '../shared/ui.js';
import { practiceSummary } from './components.js';

function practiceSetList() {
  const list = filtered();
  return (
    practiceSummary() +
    '<div class="card section">' +
    sectionHead(
      'Pilih latihan',
      BANK.filter(isVisibleSet).length +
        ' paket aktif · ' +
        BANK.filter((s) => isVisibleSet(s) && s.questions).length +
        ' paket objektif × 20 soal. Sebagian soal dipakai ulang dalam paket kombinasi. Writing/Speaking tetap berbentuk tugas IELTS; soal original, bukan Cambridge asli.',
    ) +
    '<div class="practice-filters"><div class="field"><label for="p-skill">Skill</label><select id="p-skill" data-pfilter="skill">' +
    selectOptions(['Semua', ...practiceSkills], practiceUI.practiceSkill) +
    '</select></div><div class="field"><label for="p-level">Tingkat kesulitan</label><select id="p-level" data-pfilter="level">' +
    selectOptions(['Semua', 'Easy', 'Medium', 'Hard'], practiceSelection.practiceLevel) +
    '</select></div></div><div class="practice-grid">' +
    page(list)
      .map((s) => {
        const a = latestSet(s.id),
          d = practiceState().drafts[s.id];
        return (
          '<article class="practice-card"><div class="between">' +
          badge(s.skill, 'teal') +
          badge(s.level, s.level === 'Hard' ? 'amber' : 'blue') +
          '</div><h3>' +
          esc(s.title) +
          '</h3><p>' +
          esc(s.description) +
          '</p><small class="muted">' +
          (s.questions
            ? s.questions.length + ' soal'
            : s.kind
              ? '1 tugas writing'
              : '3 bagian speaking') +
          ' · ' +
          s.minutes +
          ' menit</small>' +
          (a
            ? '<div class="practice-last">' +
              (a.total
                ? a.correct +
                  '/' +
                  a.total +
                  ' benar · ' +
                  Math.round((a.correct / a.total) * 100) +
                  '%'
                : 'Respons tersimpan') +
              ' ' +
              action('Hasil terakhir', 'presult', 'link-button', a.id) +
              '</div>'
            : '') +
          '<div style="margin-top:auto">' +
          action(d ? 'Lanjutkan latihan' : 'Mulai latihan', 'pstart', 'primary', s.id) +
          '</div></article>'
        );
      })
      .join('') +
    '</div></div>'
  );
}

export { practiceSetList };
