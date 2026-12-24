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
  for (let i = 1; i <= expected.length; i++) {
    for (let j = 1; j <= actual.length; j++) {
      lengths[i][j] =
        expected[i - 1] === actual[j - 1]
          ? lengths[i - 1][j - 1] + 1
          : Math.max(lengths[i - 1][j], lengths[i][j - 1]);
    }
  }
  const miss = [],
    extra = [];
  let i = expected.length,
    j = actual.length;
  const hits = lengths[i][j];
  while (i || j) {
    if (i && j && expected[i - 1] === actual[j - 1]) {
      i--;
      j--;
    } else if (i && (!j || lengths[i - 1][j] >= lengths[i][j - 1])) {
      miss.push(--i);
    } else {
      extra.push(actual[--j]);
    }
  }
  return { hits, n: expected.length, miss: miss.reverse(), extra: extra.reverse() };
}

export { compareTranscript, tokenize };
