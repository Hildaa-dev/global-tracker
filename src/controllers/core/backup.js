import { render } from './controller.js';
import { modal } from './forms.js';
import { save } from './store.js';
import { studioPersist } from '../practice/annotations.js';
import { pausePracticeTimer } from '../practice/timer.js';
import { practiceUI, workspace } from '../../models/core/runtime.js';
import { validState } from '../../models/core/store.js';
import { migrateRoad } from '../../models/plan/roadmap.js';
import { practiceState } from '../../models/practice/resources.js';
import { today } from '../../models/shared/date.js';
import { renderBackupFields } from '../../views/core/backup.js';
import { $, dialog } from '../../views/shared/dom.js';
import { toast } from '../../views/shared/ui.js';

function exportData() {
  const blob = new Blob(
      [
        JSON.stringify(
          {
            ...workspace.state,
            inkBackup: practiceUI.inkStore,
          },
          null,
          2,
        ),
      ],
      {
        type: 'application/json',
      },
    ),
    url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'global-track-backup-' + today() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Cadangan diekspor');
}

function backup() {
  modal('Kelola data & cadangan', renderBackupFields(), () => true, {
    submit: 'Selesai',
  });
}

function initCoreBackup() {
  $('#backup').onclick = backup;
  $('#importFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      if (!validState(imported)) throw new Error('Format salah');
      if (!confirm('Impor akan mengganti seluruh data lokal. Lanjutkan?')) return;
      pausePracticeTimer();
      workspace.state = imported;
      if (imported.inkBackup && typeof imported.inkBackup === 'object') {
        practiceUI.inkStore = {
          ...practiceUI.inkStore,
          ...imported.inkBackup,
        };
        studioPersist();
        delete workspace.state.inkBackup;
      }
      migrateRoad(workspace.state);
      practiceState();
      if (!workspace.state.roles.some((r) => r.id === workspace.state.selectedRole))
        workspace.state.selectedRole = workspace.state.roles[0].id;
      if (dialog.open) dialog.close();
      save();
      render();
    } catch {
      toast('File cadangan tidak valid atau gagal dibaca.');
    } finally {
      e.target.value = '';
    }
  };
}

export { backup, exportData, initCoreBackup };
