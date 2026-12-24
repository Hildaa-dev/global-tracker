const skills = ['Listening', 'Reading', 'Writing', 'Speaking'];

function bandOverall(w) {
  const vals = skills.map((s) => w.scores[s]);
  return vals.every((x) => x !== '' && x != null)
    ? Math.round((vals.reduce((s, x) => s + Number(x), 0) / 4) * 2) / 2
    : null;
}

export { bandOverall, skills };
