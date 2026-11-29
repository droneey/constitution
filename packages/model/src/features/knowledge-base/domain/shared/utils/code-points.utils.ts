const listCodePoints = (text: string): readonly number[] =>
  Array.from(text, (char) => char.codePointAt(0) ?? 0);

// Why: a finding lists its texts in code-point order, which no encoding changes, while `<` compares UTF-16 units.
const compareCodePoints = (a: string, b: string): number => {
  const left = listCodePoints(a);
  const right = listCodePoints(b);
  const at = left.findIndex((point, index) => point !== right[index]);

  // Why: past the end of the shorter text, the missing point sorts before every point.
  return at === -1
    ? Math.sign(left.length - right.length)
    : Math.sign((left[at] ?? 0) - (right[at] ?? -1));
};

export { compareCodePoints };
