import { compareTranscript, tokenize } from '../listening/compare.js';
import { screen, studio } from './state.js';

const campus = [
  [0, 3.36, 'The workshop was originally scheduled for nine,'],
  [3.36, 5.65, "but we've moved it to half past ten."],
  [5.65, 10.1, 'Please bring your laptop and meet us outside the library.'],
];
export const media = {
  local: null,
  source: '',
  name: '',
  recording: null,
  owner: '',
  seconds: 0,
  loop: false,
};
export const segments = () => media.local ?? campus;
export const segment = () => segments()[screen.part];
export const clipKey = () => [media.key || 'campus', screen.mode, screen.part].join('-');
export const draft = () => (studio().video[clipKey()] ??= { text: '', hints: [] });

export function parseCues(raw) {
  const stamp = (s) =>
    s
      .replace(',', '.')
      .split(':')
      .reduce((n, x) => 60 * n + Number(x), 0);
  const cues = [];
  for (const block of raw
    .trim()
    .replace(/\r/g, '')
    .split(/\n\s*\n/)) {
    const lines = block.split('\n');
    const i = lines.findIndex((l) => l.includes('-->'));
    if (i < 0) continue;
    const [start, end] = lines[i]
      .trim()
      .split(/\s+-->\s+/)
      .map((t) => stamp(t.split(/\s/)[0]));
    const text = lines
      .slice(i + 1)
      .join(' ')
      .replace(/<[^>]*>/g, '')
      .trim();
    if (
      Number.isFinite(start) &&
      start >= 0 &&
      end > start &&
      Number.isFinite(end) &&
      text.length <= 350 &&
      tokenize(text).length
    )
      cues.push([start, end, text]);
    if (cues.length >= 150) break;
  }
  return cues;
}
export function assess(reference, actual, hints) {
  const result = compareTranscript(reference, actual);
  const words = tokenize(reference);
  const hidden = hints.filter((i) => !result.miss.includes(i)).length;
  const score = Math.round(
    (Math.max(0, result.hits - hidden) * 100) / (result.n + result.extra.length),
  );
  return { score, miss: result.miss.map((i) => words[i]), extra: result.extra };
}
export const interviews = [
  [
    'IELTS Part 1 · Teaching',
    'What do you enjoy most about teaching?',
    'Can you tell me about a lesson that went particularly well?',
    'Would you like to teach the same subject in the future? Why?',
  ],
  [
    'IELTS Part 2 · A skill',
    'Describe a skill you learnt recently. Say what it was, how you learnt it and why it matters to you.',
    'What was the hardest part?',
    'Who would benefit most from learning this skill?',
  ],
  [
    'IELTS Part 3 · AI',
    'How might AI change the way children learn?',
    'How could schools protect pupils from unreliable information?',
    'Should governments regulate these tools? Why?',
  ],
  [
    'Interview · Learning Designer',
    'Tell me about a learning problem you solved.',
    'How did you decide what to build?',
    'How did you measure the impact on learners?',
  ],
  [
    'Beasiswa · Rencana studi',
    'What problem do you want to investigate during your degree?',
    'Why have you chosen this particular programme?',
    'How would you apply what you learn in a rural community?',
  ],
  [
    'Percakapan · Waktu luang',
    'What do you usually do between classes?',
    'How did you get into that habit?',
    'Would you recommend it to a busy friend?',
  ],
  [
    'Debat · Kota',
    'Should cities make public transport free?',
    'What would a critic say about your proposal?',
    'What would be a reasonable compromise?',
  ],
];
export function conversation() {
  return (studio().spoken[screen.conversation] ??= { turns: [], draft: '', ai: '', next: '' });
}
export const question = () =>
  conversation().next || interviews[screen.conversation][conversation().turns.length + 1];
export const owner = () =>
  screen.recordMode === 'shadow'
    ? 'listen-' + clipKey()
    : 'voice-' + screen.conversation + '-' + conversation().turns.length;
export function splitCoach(text) {
  const match = text.match(/^NEXT:\s*(.{1,350}\?)\s*$/im);
  return { next: match?.[1] || '', ai: (match ? text.replace(match[0], '') : text).trim() };
}
