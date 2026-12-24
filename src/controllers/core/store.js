import { persistWorkspace } from '../../models/core/store.js';
import { showSaveStatus } from '../../views/core/store.js';

function save(show = true) {
  let ok = true;
  try {
    persistWorkspace();
  } catch {
    ok = false;
  }
  showSaveStatus(ok, show);
  return ok;
}

export { save };
