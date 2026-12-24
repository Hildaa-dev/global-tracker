import { callStudio, problems, quota, status, notice } from '../../models/studio/quota.js';
import { readPreference, storePreference } from '../../models/core/store.js';
import { studyUI, workspace } from '../../models/core/runtime.js';
import { refreshStatus } from '../../views/studio/usage.js';
import { toast } from '../../views/shared/ui.js';
import { render } from '../core/controller.js';

let sequence = 0;
function update(result) {
  quota.loading = false;
  quota.issue = problems[result.code] || '';
  if (result.state?.enabled) quota.tip = '';
  if (result.state) {
    quota.state = result.state;
    const msg = notice(result.state);
    if (msg) {
      const flag =
        'studio-alert-' +
        result.state.reset +
        '-' +
        status().tone +
        '-' +
        result.state.surge +
        '-' +
        (result.state.used >= 9500);
      try {
        if (!readPreference(flag)) {
          toast(msg);
          storePreference(flag, '1');
        }
      } catch {
        toast(msg);
      }
    }
  } else if (result.code) quota.state = null;
  refreshStatus();
}
export async function refresh() {
  if (quota.busy) return;
  const id = ++sequence;
  const result = await callStudio('usage');
  if (id !== sequence) return;
  update(result);
  if (workspace.tab === 'lab9' && studyUI.activePane === 11) render();
}
export function watchUsage() {
  refresh();
  setInterval(() => {
    if (!document.hidden && workspace.tab === 'lab9') refresh();
  }, 60000);
  window.addEventListener('focus', () => {
    if (workspace.tab === 'lab9') refresh();
  });
}
export async function switchAI(enabled) {
  if (quota.busy) return;
  if (
    enabled &&
    !confirm(
      'Aktifkan AI untuk workspace ini? Teks yang diminta akan diproses Cloudflare. Pastikan Workers Free aktif.',
    )
  )
    return;
  ++sequence;
  quota.busy = true;
  const result = await callStudio('switch', { enabled });
  quota.busy = false;
  quota.tip = '';
  update(result);
  render();
}
export async function coach(feature, payload) {
  if (quota.busy) return;
  quota.tip = '';
  if (!quota.state?.enabled) {
    quota.tip = 'Mode lokal. Buka Kuota AI untuk mengecek koneksi atau mengaktifkan AI.';
    toast(quota.tip);
    refreshStatus();
    return;
  }
  if (quota.state.blocked || quota.state.used >= 9500) {
    toast(problems.limit);
    return;
  }
  const body = { feature, ...payload, id: crypto.randomUUID() };
  ++sequence;
  quota.busy = true;
  refreshStatus();
  try {
    let result = await callStudio('coach', body);
    if (result.code === 'confirm') {
      update(result);
      if (!confirm('Permintaan ini bisa melewati 85% kuota harian. Lanjutkan sekali?')) return;
      result = await callStudio('coach', { ...body, confirmed: true });
    }
    update(result);
    if (!result.answer) toast(quota.issue || 'Jawaban tidak tersedia. Latihan lokal tetap aktif.');
    return result.answer;
  } finally {
    quota.busy = false;
    refreshStatus();
  }
}
