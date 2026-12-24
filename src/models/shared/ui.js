import { workspace } from '../core/runtime.js';

function pct(a, b) {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}

const roleBy = (id) => workspace.state.roles.find((r) => r.id === id) || workspace.state.roles[0];

export { pct, roleBy };
