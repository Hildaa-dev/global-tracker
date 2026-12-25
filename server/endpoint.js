import { cachedTranscript } from './transcripts.js';
import { prepare, snapshot, reserve, settle, boundaries } from './ledger.js';
import { plan, resultOf } from './coach.js';

const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
const error = (code, status = 400, state) => reply({ code, state }, status);
const ready = new WeakSet();
export async function studioEndpoint(request, env) {
  const url = new URL(request.url);
  const db = env.global_track_ink ?? env.DB;
  const prefix = '/api/studio/transcript/';
  if (url.pathname.startsWith(prefix)) {
    if (request.method !== 'GET') return error('method', 405);
    const result = await cachedTranscript(db, url.pathname.slice(prefix.length));
    return result ? reply(result) : error('unknown', 404);
  }
  if (!db?.prepare || !env.AI?.run) return error('configuration', 503);
  try {
    if (!ready.has(db)) {
      await prepare(db);
      ready.add(db);
    }
    if (request.method === 'GET' && url.pathname === '/api/studio/usage')
      return reply({ state: await snapshot(db) });
    if (
      request.method !== 'POST' ||
      request.headers.get('Origin') !== url.origin ||
      request.headers.get('Content-Type')?.split(';')[0] !== 'application/json'
    )
      return error('denied', 403);
    const bodySize = Number(request.headers.get('Content-Length'));
    if (bodySize > 5500000) return error('size', 413);
    const raw = await request.text();
    if (raw.length > 5500000) return error('size', 413);
    const input = JSON.parse(raw);
    if (!input || typeof input !== 'object') return error('invalid');
    if (url.pathname === '/api/studio/switch' && typeof input.enabled === 'boolean') {
      await db
        .prepare('UPDATE gt_ai_v11_config SET enabled=? WHERE id=1')
        .bind(+input.enabled)
        .run();
      return reply({ state: await snapshot(db) });
    }
    if (url.pathname !== '/api/studio/coach') return error('invalid');
    const { id, feature } = input;
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{12,80}$/.test(id)) return error('invalid');
    const job = plan(input);
    if (!job) return error('invalid');
    const now = Date.now();
    const gate = await reserve(db, {
      now,
      feature,
      id,
      units: job.units,
      confirmed: input.confirmed === true,
    });
    if (gate !== 'ok') return error(gate, gate === 'confirm' ? 409 : 429, await snapshot(db));
    try {
      const out = await env.AI.run(job.model, job.params);
      const { cost, answer } = resultOf(job, out);
      await settle(db, id, cost, 'ok');
      return reply({ answer, state: await snapshot(db) });
    } catch (err) {
      // Keep the estimate if the provider may already have processed a request.
      const full = /daily|neurons|quota|free allocation|free tier/i.test(String(err?.message));
      if (full)
        await db
          .prepare('UPDATE gt_ai_v11_config SET blocked_until=? WHERE id=1')
          .bind(boundaries(now).reset)
          .run();
      await settle(db, id, full ? 0 : job.units, full ? 'blocked' : 'uncertain');
      return error(full ? 'limit' : 'provider', 503, await snapshot(db));
    }
  } catch (err) {
    return error(err instanceof SyntaxError ? 'invalid' : 'configuration', 503);
  }
}
