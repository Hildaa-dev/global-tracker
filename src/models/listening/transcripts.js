import bundled from '../../data/studio/transcripts.json' with { type: 'json' };
const pending = new Map();
const loaded = new Map();
export function transcript(key) {
  return loaded.get(key) || (Object.hasOwn(bundled, key) ? bundled[key] : null);
}
// One request per lesson per tab. Never send learner text to the transcript cache.
export function warmTranscript(key) {
  if (!Object.hasOwn(bundled, key)) return;
  if (!pending.has(key))
    pending.set(
      key,
      fetch('/api/studio/transcript/' + encodeURIComponent(key), { credentials: 'same-origin' })
        .then(async (response) => {
          if (!response.ok) return;
          const { lesson } = await response.json();
          if (JSON.stringify(lesson) === JSON.stringify(bundled[key])) loaded.set(key, lesson);
        })
        .catch(() => {}),
    );
  return pending.get(key);
}
