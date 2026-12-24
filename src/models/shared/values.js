const KEY = 'global-track-v1';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const n = (v) => Math.max(0, Number(v) || 0),
  fmt = (v) =>
    Number(v).toLocaleString('id-ID', {
      maximumFractionDigits: 2,
    }),
  cap = (x, max) => Math.min(n(x), max);

export { KEY, cap, fmt, n, uid };
