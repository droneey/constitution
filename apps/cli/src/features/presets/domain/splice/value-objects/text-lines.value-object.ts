const LF = '\n';

const CRLF = '\r\n';

interface Replacement {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

const readLineEnd = (text: string): typeof CRLF | typeof LF => (text.includes(CRLF) ? CRLF : LF);

const findLineStart = (text: string, offset: number): number =>
  text.lastIndexOf(LF, offset - 1) + 1;

const findLineEnd = (text: string, offset: number): number => {
  const end = text.indexOf(LF, offset);

  return end < 0 ? text.length : end + 1;
};

const replace = (text: string, { end, start, text: inserted }: Replacement): string =>
  `${text.slice(0, start)}${inserted}${text.slice(end)}`;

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
