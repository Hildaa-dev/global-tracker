import content from '../../data/studio/grammar-curriculum.json' with { type: 'json' };

export const groups = [
  'Fondasi',
  'Tenses & time',
  'Modals & conditionals',
  'Voice & reporting',
  'Clauses & coherence',
  'Verb patterns',
  'Adjectives & adverbs',
  'Prepositions & collocations',
  'Advanced writing',
];

// Keep identifiers and exercise sequences of pre-existing lessons unchanged.
const legacy = {
  pronouns: ['Fondasi', 'M 82–83; A 8', 'possessives'],
  agreement: ['Fondasi', 'M 2, 79; A 6', 'present-simple'],
  count: ['Fondasi', 'M 69–71, 87; A 7', 'articles'],
  past: ['Tenses & time', 'M 5; A 2', 'past-continuous'],
  perfect: ['Tenses & time', 'M 7–14; A 3', 'perfect-continuous'],
  condition: ['Modals & conditionals', 'M 38–39; A 20', 'third-conditional'],
  mixed: ['Modals & conditionals', 'M 38–40; A 20', 'conditional-inversion'],
  passive: ['Voice & reporting', 'M 42–44; A 11', 'passive-forms'],
  clause: ['Clauses & coherence', 'M 113; A 17, 19', 'connectors'],
  relative: ['Clauses & coherence', 'M 92–97; A 13', 'nondefining-relative'],
  contrast: ['Clauses & coherence', 'M 113; A 17', 'advanced-concession'],
  infinitive: ['Verb patterns', 'M 54; A 14', 'verb-ing'],
  object: ['Verb patterns', 'M 55; A 15', 'causative'],
  gerund: ['Verb patterns', 'M 60–62; A 14', 'prep-patterns'],
  trends: ['Prepositions & collocations', 'M 120, 128–129; A 2', 'troublesome-verbs'],
  report: ['Advanced writing', 'M 28–30, 45; A 10–12', 'hedging'],
  inversion: ['Advanced writing', 'M 109–110; A 20', 'advanced-inversion'],
};
const anchors = {
  be: ['pronouns'],
  'present-simple': ['agreement'],
  plural: ['count'],

  'since-for': ['perfect'],
  'zero-first': ['condition'],
  'third-conditional': ['mixed'],

  coordination: ['clause'],
  'defining-relative': ['relative'],
  connectors: ['contrast'],
  'verb-ing': ['infinitive', 'object', 'gerund'],
  'noun-prep': ['trends'],
  hedging: ['report'],
  'advanced-inversion': ['inversion'],
};
const names = [
  'Maya',
  'Alex',
  'Jordan',
  'Sam',
  'Riley',
  'Morgan',
  'Avery',
  'Casey',
  'Taylor',
  'Robin',
  'Jamie',
  'Drew',
  'Kit',
  'Quinn',
  'Sasha',
];
const clean = (text) => (text === '(no article)' ? '' : text);
export function fillBlank(sentence, answer) {
  return sentence.replace(/___|\[ [^\]]+ \]/, clean(answer)).replace(/ {2,}/g, ' ');
}
export function enrich(existing) {
  const originals = new Map(
    existing.map((item) => {
      const [group, ref, related] = legacy[item.id];
      return [item.id, { ...item, group, ref, related }];
    }),
  );
  const result = [];
  for (const group of groups) {
    for (const item of content.filter((lesson) => lesson.group === group)) {
      for (const id of {
        'past-continuous': ['past'],
        'passive-forms': ['passive'],
        'perfect-continuous': ['perfect'],
      }[item.id] || []) {
        if (!originals.has(id)) continue;
        result.push(originals.get(id));
        originals.delete(id);
      }
      result.push({
        ...item,
        example: fillBlank(
          item.questions[0].sentence.replaceAll('@', 'Maya'),
          item.questions[0].key,
        ),
      });
      for (const id of anchors[item.id] || []) {
        if (originals.get(id)?.group !== group) continue;
        result.push(originals.get(id));
        originals.delete(id);
      }
    }
    for (const [id, item] of originals) {
      if (item.group === group) {
        result.push(item);
        originals.delete(id);
      }
    }
  }
  return result;
}
export function curriculumExercise(lesson, index, stage, round) {
  const pattern = lesson.questions[(index + round + stage) % lesson.questions.length];
  const name = names[(index * 7 + round * 3 + stage * 5) % names.length];
  const base = pattern.sentence.replaceAll('@', name);
  const choices = [pattern.key, pattern.wrong];
  return {
    sentence: stage === 2 ? base.replace('___', '[ ' + pattern.wrong + ' ]') : base,
    key: pattern.key,
    choices: (index + round + stage) % 2 ? choices.reverse() : choices,
    explain: pattern.why,
  };
}
export function normalizeAnswer(value) {
  const answer = value.toLowerCase().trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  return ['no article', 'zero article', '—', '-'].includes(answer) ? '(no article)' : answer;
}
