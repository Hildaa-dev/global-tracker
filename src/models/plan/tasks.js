import { uid } from '../shared/values.js';

function makeTask(category, title, plan, priority = 'Sedang') {
  return {
    id: uid(),
    category,
    title,
    plan,
    actual: 0,
    priority,
    done: false,
  };
}

export { makeTask };
