import { nextMock } from '../../models/plan/band-targets.js';
import { render } from '../core/controller.js';
import { modal } from '../core/forms.js';
import { go } from '../core/router.js';
import { practiceUI, workspace } from '../../models/core/runtime.js';
import { mockDefault } from '../../models/practice/mock.js';
import { practiceState } from '../../models/practice/resources.js';
import { range, shift, today } from '../../models/shared/date.js';
import { renderMockEditFields } from '../../views/practice/mock.js';
import { toast } from '../../views/shared/ui.js';

function mockEdit(k) {
  const v = mockDefault(k);
  modal('Mock test · ' + range(k), renderMockEditFields(v), (d) => {
    if (!d.date || d.date < k || d.date > shift(k, 6)) {
      toast('Pilih tanggal dalam minggu ini atau pindah ke minggu lain.');
      return false;
    }
    if (d.duration && (!Number.isFinite(+d.duration) || +d.duration < 0)) {
      toast('Durasi harus positif.');
      return false;
    }
    practiceState().weeklyMocks ??= {};
    practiceState().weeklyMocks[k] = d;
  });
}

function handleMockActions(a, id) {
  if (a === 'gt-mock-open') {
    practiceUI.mockWeek =
      id || nextMock(today(), practiceState().weeklyMocks || {})?.key || workspace.week;
    practiceUI.practiceView = 'mock';
    go('practice');
    return true;
  }
  if (a === 'gt-mock-week') {
    practiceUI.mockWeek = id;
    practiceUI.practiceView = 'mock';
    if (workspace.tab !== 'practice') go('practice');
    else render();
    return true;
  }
  if (a === 'gt-mock-edit') {
    mockEdit(id);
    return true;
  }
  return false;
}

export { handleMockActions };
