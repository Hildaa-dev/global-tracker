import { learningState, savedWords } from '../learning/store.js';
import { today } from '../shared/date.js';
import { starterWords } from '../vocabulary/catalog.js';
import { cues, topics } from './prompts.js';

function sentenceDraft() {
  const day = today(),
    n = Math.floor(Date.parse(day) / 86400000);
  return (learningState().days[day] ??= {
    topic: topics[n % topics.length],
    cue: n % cues.length,
    term: savedWords()[0]?.term || starterWords[n % starterWords.length][0],
    lines: ['', '', ''],
    versions: [],
  });
}

export { sentenceDraft };
