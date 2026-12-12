import type { YamlValue } from '@droneey/constitution-model';

const LF = '\n';

const CRLF = '\r\n';

interface Replacement {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

// Why: a merge git left unresolved is no list of the project's items;
// reading its markers as items would hide it.
const CONFLICT_MARKER = /^(?:<{7}|={7}|>{7}|\|{7})(?: |$)/;

interface Line {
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

const listLines = (text: string): readonly Line[] => {
  const lines: Line[] = [];
  let start = 0;

  while (start < text.length) {
    const end = findLineEnd(text, start);

    lines.push({
      end,
      start,
      text: text.slice(start, end).replace(/\r?\n/, ''),
    });
    start = end;
  }

  return lines;
};

const checkIsConflicted = (lines: readonly Line[]): boolean =>
  lines.some((line) => CONFLICT_MARKER.test(line.text));

const writeItem = (listed: YamlValue): string | undefined =>
  typeof listed === 'string' || typeof listed === 'number' || typeof listed === 'boolean'
    ? String(listed)
    : undefined;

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
  checkIsConflicted,
  findLineEnd,
  findLineStart,
  insertLines,
  listLines,
  readLineEnd,
  replace,
  writeItem,
};

export type { Line, Replacement };
export { TextLines };
