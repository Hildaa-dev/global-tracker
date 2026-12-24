import grammar from '../../data/practice/grammar.json' with { type: 'json' };
import reading from '../../data/practice/reading.json' with { type: 'json' };
import listening from '../../data/practice/listening.json' with { type: 'json' };
import writing from '../../data/practice/writing.json' with { type: 'json' };
import speakingSets from '../../data/practice/speaking.json' with { type: 'json' };
import order from '../../data/practice/order.json' with { type: 'json' };

function loadQuestionBank() {
  const sets = [...grammar, ...reading, ...listening, ...writing, ...speakingSets];
  const byId = new Map(sets.map((set) => [set.id, set]));
  if (
    byId.size !== sets.length ||
    order.length !== sets.length ||
    new Set(order).size !== order.length
  )
    throw Error('Duplicate or missing practice ID. Check order.json.');
  return order.map((id) => {
    const set = byId.get(id);
    if (!set) throw Error('Unknown practice ID: ' + id);
    return set;
  });
}

export { loadQuestionBank };
