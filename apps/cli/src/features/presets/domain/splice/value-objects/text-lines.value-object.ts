const LF = '\n';

const CRLF = '\r\n';

/** A replacement of a text's span by new text. */
interface Replacement {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

// Why: a file keeps its own end of line; a file holding none takes `\n`.
const readLineEnd = (text: string): typeof CRLF | typeof LF => (text.includes(CRLF) ? CRLF : LF);

const findLineStart = (text: string, offset: number): number =>
  text.lastIndexOf(LF, offset - 1) + 1;

// Why: a line's end is past its end of line, so removing a line up to it removes the whole line.
const findLineEnd = (text: string, offset: number): number => {
  const end = text.indexOf(LF, offset);

  return end < 0 ? text.length : end + 1;
};

const replace = (text: string, { end, start, text: inserted }: Replacement): string =>
  `${text.slice(0, start)}${inserted}${text.slice(end)}`;

// Why: text inserted at a file's end that holds no end of line starts on a line of its own.
const insertLines = (
  text: string,
  at: {
    offset: number;
    lines: string;
  },
): string => {
  const opening =
    at.offset === text.length && text !== '' && !text.endsWith(LF) ? readLineEnd(text) : '';

  return replace(text, {
    end: at.offset,
    start: at.offset,
    text: `${opening}${at.lines}`,
  });
};

const TextLines = {
  findLineEnd,
  findLineStart,
  insertLines,
  readLineEnd,
  replace,
};

export type { Replacement };
export { TextLines };
