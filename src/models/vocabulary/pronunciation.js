import forms from '../../data/pronunciation.json' with { type: 'json' };
const byTerm = new Map(Object.entries(forms).map(([term, pair]) => [term.toLowerCase(), pair]));
export const pronunciationFor = (term) => byTerm.get(term.trim().toLowerCase());
