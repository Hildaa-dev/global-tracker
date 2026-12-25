import { composeWorker } from '../scripts/compose.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { studioEndpoint } from '../server/endpoint.js';
import { boundaries, prepare, reserve, snapshot } from '../server/ledger.js';
import { WHISPER, LLAMA } from '../server/coach.js';
import { lessons, exercise, levels } from '../src/models/studio/grammar.js';
import { parseCues, assess, splitCoach } from '../src/models/studio/media.js';
import { topics, checkLine } from '../src/models/studio/writing.js';
import { passages } from '../src/models/studio/reading.js';
import { status, notice } from '../src/models/studio/quota.js';
import { library } from '../src/models/vocabulary/catalog.js';

function memory() {
  const db = new DatabaseSync(':memory:');
  return {
    prepare(sql) {
      const stmt = () => db.prepare(sql);
      let params = [];
      return {
        bind(...args) {
          params = args;
          return this;
        },
        first() {
          return stmt().get(...params);
        },
        run() {
          if (/^SELECT/i.test(sql)) return { results: stmt().all(...params) };
          return { meta: stmt().run(...params) };
        },
      };
    },
    batch(items) {
      return items.map((stmt) => stmt.run());
    },
  };
}
const url = 'https://example.test';
const query = async (env, name, body, origin = url) => {
  const req = new Request(
    url + '/api/studio/' + name,
    body
      ? {
          method: 'POST',
          headers: { Origin: origin, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : {},
  );
  return (await studioEndpoint(req, env)).json();
};
const id = () => crypto.randomUUID();

test('AI requires opt in, rejects cross-origin, deduplicates calls and never stores response text in quota', async () => {
  const calls = [];
  const env = {
    global_track_ink: memory(),
    AI: {
      run(model) {
        calls.push(model);
        return {
          response: 'reply',
          text: 'transcript',
          usage: { prompt_tokens: 4, completion_tokens: 2 },
        };
      },
    },
  };
  const question = { feature: 'writing', text: 'My writing', id: id() };
  assert.equal((await query(env, 'usage')).state.enabled, false);
  assert.equal((await query(env, 'coach', question)).code, 'disabled');
  assert.equal(
    (await query(env, 'switch', { enabled: true }, 'https://other.test')).code,
    'denied',
  );
  await query(env, 'switch', { enabled: true });
  assert.equal((await query(env, 'coach', question)).answer, 'reply');
  assert.equal((await query(env, 'coach', question)).code, 'duplicate');
  assert.equal(
    (await query(env, 'coach', { feature: 'voice', seconds: 12, audio: 'YWJj', id: id() })).answer,
    'transcript',
  );
  assert.deepEqual(calls, [LLAMA, WHISPER]);
  const usage = await query(env, 'usage');
  assert.doesNotMatch(JSON.stringify(usage), /My writing|transcript|reply/);
  assert.equal(usage.state.features.length, 2);
  assert.equal((await query({}, 'usage')).code, 'configuration');
});
test('Simultaneous reservations share D1 and respect projected limits, daily reset and burst warnings', async () => {
  const db = memory(),
    now = Date.parse('2026-12-24T06:12:00Z');
  await prepare(db);
  db.prepare('UPDATE gt_ai_v11_config SET enabled=1').run();
  const ask = (units, confirmed = false) =>
    reserve(db, { now, feature: 'writing', units, id: id(), confirmed });
  assert.equal(await ask(8400), 'ok');
  assert.equal(await ask(100), 'confirm');
  assert.equal(await ask(100, true), 'ok');
  const results = await Promise.all([ask(1000, true), ask(1000, true)]);
  assert.deepEqual(results, ['ok', 'limit']);
  const state = await snapshot(db, now);
  assert.equal(state.used, 9500);
  assert.ok(state.surge);
  assert.equal((await snapshot(db, boundaries(now).reset)).used, 0);
  for (const [used, expected] of [
    [5000, 'Setengah'],
    [7000, '70%'],
    [8500, 'konfirmasi'],
    [9500, 'dijeda'],
  ]) {
    const model = { enabled: true, used };
    assert.equal(status(model).percent, used / 100);
    assert.ok(notice(model).includes(expected));
  }
});
test('Provider quota failures block further use. Maximum six requests per minute', async () => {
  const env = {
    DB: memory(),
    AI: {
      run() {
        throw Error('daily neurons exhausted');
      },
    },
  };
  await query(env, 'switch', { enabled: true });
  const res = await query(env, 'coach', { feature: 'speaking', id: id(), text: 'Hello' });
  assert.equal(res.code, 'limit');
  assert.ok(res.state.blocked);
  const db = memory();
  await prepare(db);
  db.prepare('UPDATE gt_ai_v11_config SET enabled=1').run();
  for (let i = 0; i < 7; i++)
    assert.equal(
      await reserve(db, { id: id(), now: Date.now(), feature: 'grammar', units: 20 }),
      i < 6 ? 'ok' : 'rate',
    );
});
test('Lesson variants, writing alternatives, reading, and vocabulary content', () => {
  for (const l of lessons)
    for (const level of levels.keys()) {
      const items = Array.from({ length: 15 }, (_, i) => exercise(l, i, level));
      assert.equal(new Set(items.map((q) => q.sentence)).size, 15, l.name);
      for (const q of items) {
        assert.ok(q.choices.includes(q.key));
        assert.doesNotMatch(q.sentence, /[#@~]/);
      }
    }
  assert.ok(checkLine(topics[0][2][0][2], 0).known);
  assert.equal(library.length, new Set(library.map((card) => card.id)).size);
  for (const card of library)
    assert.ok(card.example.toLowerCase().includes(card.term.toLowerCase()));
  for (const p of passages) {
    assert.ok(p.passage.length && p.questions.length);
    for (const q of p.questions) assert.ok(q.answer.length && q.explain);
  }
});
test('Subtitle timing and hint-aware dictation scoring', () => {
  assert.deepEqual(
    parseCues(
      'WEBVTT\n\n00:01.020 --> 00:03.100\nOne line\n\n2\n00:00:04,000 --> 00:00:05,000\nTwo.',
    ),
    [
      [1.02, 3.1, 'One line'],
      [4, 5, 'Two.'],
    ],
  );
  assert.equal(assess('Some good news.', 'Some good news', [0]).score, 67);
  assert.equal(assess('Some good news.', 'Some good', [2]).score, 67);
  assert.equal(splitCoach('Bagus.\nNEXT: What do you teach?').next, 'What do you teach?');
});
test('Built Worker keeps studio routes behind the existing login', async () => {
  const source = await composeWorker({});
  const url = 'https://app.example.org';
  const origin = new URL(url).origin;
  const worker = (
    await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
  ).default;
  const password = crypto.randomUUID(),
    username = 'test-user';
  const env = {
    APP_PASSWORD: password,
    APP_USERNAME: username,
    global_track_ink: memory(),
    AI: {
      run() {
        throw Error('Unexpected AI call');
      },
    },
  };
  const endpoint = url + '/api/studio/usage';
  assert.ok(
    [401, 302, 303, 403].includes(
      (await worker.fetch(new Request(url + '/api/studio/transcript/fieldwork'), env)).status,
    ),
  );
  const rejected = await worker.fetch(new Request(endpoint), env);
  assert.ok([401, 302, 303, 403].includes(rejected.status));
  let headers;
  if (source.includes('await sessionGate')) {
    const login = await worker.fetch(
      new Request(url + '/login', {
        method: 'POST',
        headers: { Origin: origin },
        body: new URLSearchParams({ username, password }),
      }),
      env,
    );
    assert.equal(login.status, 303);
    headers = { Cookie: login.headers.get('set-cookie').split(';')[0] };
  } else headers = { Authorization: 'Basic ' + btoa(username + ':' + password) };
  const response = await worker.fetch(new Request(endpoint, { headers }), env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).state.enabled, false);
});

test('Transcript cache uses only known lessons and works without AI or D1', async () => {
  const env = { DB: memory() };
  const route = 'transcript/fieldwork';
  assert.equal((await query(env, route)).cache, 'updated');
  assert.equal((await query(env, route)).cache, 'hit');
  env.DB.prepare("UPDATE gt_transcript_v15 SET payload='stale'").run();
  assert.equal((await query(env, route)).cache, 'updated');
  assert.equal((await query({}, route)).cache, 'bundled');
  assert.equal((await query(env, 'transcript/unknown')).code, 'unknown');
  assert.equal((await query(env, route, {})).code, 'method');
});
