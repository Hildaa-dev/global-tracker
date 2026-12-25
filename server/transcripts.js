import entries from '../src/data/studio/transcripts.json' with { type: 'json' };
const initialized = new WeakSet();
export async function cachedTranscript(db, key) {
  if (!Object.hasOwn(entries, key)) return null;
  const lesson = entries[key];
  if (!db?.prepare) return { lesson, cache: 'bundled' };
  try {
    if (!initialized.has(db)) {
      await db
        .prepare(
          'CREATE TABLE IF NOT EXISTS gt_transcript_v15 (id TEXT PRIMARY KEY, payload TEXT NOT NULL)',
        )
        .run();
      initialized.add(db);
    }
    const found = await db
      .prepare('SELECT payload FROM gt_transcript_v15 WHERE id=?')
      .bind(key)
      .first();
    const serialized = JSON.stringify(lesson);
    if (found?.payload === serialized) return { lesson: JSON.parse(found.payload), cache: 'hit' };
    await db
      .prepare(
        'INSERT INTO gt_transcript_v15(id,payload) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload',
      )
      .bind(key, serialized)
      .run();
    return { lesson, cache: 'updated' };
  } catch {
    return { lesson, cache: 'bundled' };
  }
}
