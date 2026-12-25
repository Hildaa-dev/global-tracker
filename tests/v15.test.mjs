import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, exercise } from '../src/models/studio/grammar.js';
import { matches } from '../src/models/studio/mixed.js';
import { library } from '../src/models/vocabulary/catalog.js';
import { pronunciationFor } from '../src/models/vocabulary/pronunciation.js';
import { clips } from '../src/models/listening/dictation.js';
import { transcript } from '../src/models/listening/transcripts.js';
import { assess } from '../src/models/studio/media.js';
import {
  catalog,
  guidedCues,
  clipNote,
  updateNote,
  gradeClip,
  youtubeState,
} from '../src/models/studio/youtube.js';
import { workspace } from '../src/models/core/runtime.js';
test('UK and US pronunciations cover the vocabulary library', () => {
  for (const { term } of library)
    assert.ok(pronunciationFor(term)?.filter(Boolean).length === 2, term);
});
test('Six mixed formats per lesson, all gradeable', () => {
  for (const lesson of lessons) {
    const formats = new Set();
    for (let i = 0; i < 15; i++) {
      const q = exercise(lesson, i, 3);
      formats.add(q.kind);
      assert.ok(q.key && matches(q, ' ' + q.key + ' ') && !matches(q, 'zzz'), lesson.id);
      assert.ok(!q.sentence.includes('undefined'), lesson.id);
    }
    assert.equal(formats.size, 6);
  }
});
test('All built-in scripts match the text played and segments stay ordered', () => {
  for (const s of clips) {
    assert.equal(transcript(s.id).en, s.audio);
    assert.ok(transcript(s.id).id);
  }
  for (const key of ['campus', 'fieldwork']) {
    let last = 0;
    for (const [start, end, en, id] of transcript(key).cues) {
      assert.ok(start >= last && end > start && id);
      assert.equal(assess(en, en, []).score, 100);
      last = end;
    }
  }
});
test('Guided YouTube clips have individual references and respect saved user edits', () => {
  workspace.state = {};
  let n = 0;
  for (const { id } of catalog) {
    const state = youtubeState();
    state.selected = id;
    for (const c of guidedCues(id)) {
      state.ranges[id] = { start: c.start, end: c.end };
      assert.ok(c.start < c.end && c.en && c.translation && c.source);
      assert.equal(clipNote().reference, c.en);
      updateNote('answer', c.en);
      assert.ok(gradeClip());
      assert.equal(clipNote().result.score, 100);
      updateNote('reference', 'Custom reference');
      assert.equal(clipNote().reference, 'Custom reference');
      n++;
    }
  }
  assert.equal(n, 18);
});
