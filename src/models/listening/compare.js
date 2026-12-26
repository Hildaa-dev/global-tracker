const tokenize = (text) =>
  text
    .toLowerCase()
    .replaceAll('’', "'")
    .match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];

function compareTranscript(reference, response) {
  const expected = tokenize(reference),
    actual = tokenize(response);
  const lengths = Array.from(
    { length: expected.length + 1 },
    () => new Uint16Array(actual.length + 1),
  );
  // Use suffix lengths so repeated tokens are matched from the start of the answer.
  for (let i = expected.length - 1; i >= 0; i--) {
    for (let j = actual.length - 1; j >= 0; j--) {
      lengths[i][j] =
        expected[i] === actual[j]
          ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const miss = [],
    extra = [];
  let i = 0,
    j = 0;
  while (i < expected.length || j < actual.length) {
    if (i < expected.length && expected[i] === actual[j]) {
      i++;
      j++;
    } else if (
      j < actual.length &&
      (i === expected.length || lengths[i][j + 1] >= lengths[i + 1][j])
    )
      extra.push(actual[j++]);
    else miss.push(i++);
  }
  return { hits: lengths[0][0], n: expected.length, miss, extra };
}

export { compareTranscript, tokenize };
