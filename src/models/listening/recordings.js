// Question numbers in the practice bank start at one, unlike array indices.
export function recordingIndex(set, number) {
  return set.recordings?.findIndex(({ start, end }) => start <= number && number <= end) ?? -1;
}
