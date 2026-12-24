// One authenticated workspace, one shared ledger. Timestamps use UTC like Workers AI.
export const DAILY = 10000,
  STOP = 9500,
  CONFIRM = 8500,
  PER_MINUTE = 6;
const DAY = 86400000;
export function boundaries(now) {
  const start = Math.floor(now / DAY) * DAY;
  return { start, reset: start + DAY };
}
export function estimateText(input, output) {
  return Math.ceil((input * 26668 + output * 204805) / 1e6);
}
export function estimateVoice(seconds) {
  return Math.ceil((46.63 * seconds) / 60);
}
export async function prepare(db) {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS gt_ai_v11_config (id INTEGER PRIMARY KEY,enabled INTEGER NOT NULL, blocked_until INTEGER NOT NULL)`,
    ),
    db.prepare(`INSERT OR IGNORE INTO gt_ai_v11_config VALUES(1,0,0)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS gt_ai_v11 (id TEXT PRIMARY KEY, time INTEGER NOT NULL, feature TEXT NOT NULL, cost INTEGER NOT NULL, result TEXT NOT NULL)`,
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS gt_ai_time ON gt_ai_v11(time)`),
  ]);
}
export async function snapshot(db, now = Date.now()) {
  const { start, reset } = boundaries(now);
  const [settings, rows, recent] = await db.batch([
    db.prepare('SELECT enabled,blocked_until FROM gt_ai_v11_config WHERE id=1'),
    db
      .prepare(
        'SELECT feature,SUM(cost) AS units,COUNT(*) AS calls FROM gt_ai_v11 WHERE time>=? GROUP BY feature',
      )
      .bind(start),
    db
      .prepare(
        'SELECT feature,time,cost,result FROM gt_ai_v11 WHERE time>=? ORDER BY time DESC LIMIT 80',
      )
      .bind(start),
  ]);
  const config = settings.results[0];
  const used = rows.results.reduce((n, r) => n + r.units, 0);
  const history = recent.results;
  return {
    enabled: !!config.enabled,
    blocked: config.blocked_until > now,
    used,
    reset,
    limit: DAILY,
    stop: STOP,
    confirm: CONFIRM,
    surge: history.filter((r) => r.time > now - 600000).reduce((n, r) => n + r.cost, 0) >= 2000,
    features: rows.results,
    history: history.slice(0, 10),
  };
}
export async function reserve(db, { id, now, feature, units, confirmed }) {
  const { start } = boundaries(now);
  // Atomic guard. Two tabs cannot reserve the last units in parallel.
  const [, , insert] = await db.batch([
    db.prepare('DELETE FROM gt_ai_v11 WHERE time < ?').bind(start - 7 * DAY),
    db
      .prepare('UPDATE gt_ai_v11 SET result=? WHERE result=? AND time<?')
      .bind('uncertain', 'pending', now - 180000),
    db
      .prepare(
        `INSERT OR IGNORE INTO gt_ai_v11 (id,time,feature,cost,result)
   SELECT ?,?,?,?,'pending' FROM gt_ai_v11_config
   WHERE id=1 AND enabled=1 AND blocked_until<=?
   AND (SELECT COUNT(*) FROM gt_ai_v11 WHERE time>?) < ?
   AND COALESCE((SELECT SUM(cost) FROM gt_ai_v11 WHERE time>=?),0)+? <= ?`,
      )
      .bind(
        id,
        now,
        feature,
        units,
        now,
        now - 60000,
        PER_MINUTE,
        start,
        units,
        confirmed ? STOP : CONFIRM - 1,
      ),
  ]);
  if (insert.meta.changes === 1) return 'ok';
  const state = await snapshot(db, now);
  if (!state.enabled) return 'disabled';
  if (state.blocked || state.used + units > STOP) return 'limit';
  if (await db.prepare('SELECT id FROM gt_ai_v11 WHERE id=?').bind(id).first()) return 'duplicate';
  if (!confirmed && state.used + units >= CONFIRM) return 'confirm';
  return 'rate';
}
export function settle(db, id, cost, result) {
  return db
    .prepare('UPDATE gt_ai_v11 SET cost=?, result=? WHERE id=?')
    .bind(cost, result, id)
    .run();
}
