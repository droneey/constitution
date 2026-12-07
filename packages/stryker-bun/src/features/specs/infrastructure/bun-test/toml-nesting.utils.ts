// Why: the longest quotes first, so a multi-line string is not read as an empty one.
const quotes = [
  '"""',
  "'''",
  '"',
  "'",
];

const openers = new Set([
  '[',
  '{',
]);

const closers = new Set([
  ']',
  '}',
]);

// Why: TOML lets a multi-line string end in up to two quotes of its own before its closing three.
const MAX_TRAILING_QUOTES = 2;

const findEndOfLine = (text: string, start: number): number => {
  const end = text.indexOf('\n', start);

  return end === -1 ? text.length : end;
};

const findStringEnd = (text: string, start: number, quote: string): number => {
  let index = start;

  // Stryker disable next-line EqualityOperator: a step past the end leaves the caller's loop as the end does
  while (index < text.length && !text.startsWith(quote, index)) {
    // Why: only a basic string escapes, and an escaped quote does not close it.
    index += quote.charAt(0) === '"' && text[index] === '\\' ? 2 : 1;
  }

  let end = index + quote.length;

  for (
    let trailing = 0;
    quote.length > 1 && trailing < MAX_TRAILING_QUOTES && text[end] === quote[0];
    trailing += 1
  ) {
    end += 1;
  }

  return end;
};

// Why: a bracket in a string or a comment nests nothing, so both are skipped whole.
const measureTomlNesting = (text: string): number => {
  let deepest = 0;
  let depth = 0;
  let index = 0;

  // Stryker disable next-line EqualityOperator: the end of the text holds no character, so a step on it counts nothing
  while (index < text.length) {
    const character = text.charAt(index);
    const quote = quotes.find((candidate) => text.startsWith(candidate, index));

    if (quote !== undefined) {
      index = findStringEnd(text, index + quote.length, quote);
    } else if (character === '#') {
      index = findEndOfLine(text, index);
    } else {
      depth += openers.has(character) ? 1 : 0;
      // Why: a closer with no opener does not hide the levels after it.
      depth = Math.max(depth - (closers.has(character) ? 1 : 0), 0);
      deepest = Math.max(deepest, depth);
      index += 1;
    }
  }

  return deepest;
};

export { measureTomlNesting };
