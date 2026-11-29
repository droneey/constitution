import type { YamlMap, YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../shared/value-objects';
import { EditKind } from '../../shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  FormatText,
  Parsed,
  Rendered,
} from './file-text.value-object';
import { FileText } from './file-text.value-object';
import { TextLines } from './text-lines.value-object';

const LINE_END = /\r?\n$/;

const WHOLE_NUMBER = /^\d+$/;

/** The marks that open a comment line, and the one between a key and its value. */
const COMMENT_MARKS = '#;';

const EQUALS = '=';

/** The keys before a file's first header: the section `''`, written first with no header. */
const PREAMBLE = '';

/** A line of an INI file: where it lies, its section, and, for a `key = value` line, its key and value's span. */
interface IniLine {
  readonly end: number;
  readonly isHeader: boolean;
  readonly key: string | undefined;
  readonly section: string;
  readonly start: number;
  readonly value: string;
  readonly valueStart: number;
}

/** Where a key lies: its section, `''` before the first header, and its name. */
interface IniPlace {
  readonly key: string;
  readonly section: string;
}

// Why: a whole number past the safe range would read as another number, so it stays the text it is.
const readScalar = (raw: string): YamlValue => {
  if (raw === 'true' || raw === 'false') {
    return raw === 'true';
  }

  return WHOLE_NUMBER.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : raw;
};

// Why: a header is a line of `[name]` alone, its name not empty, read by its ends so its length cannot slow it.
const readHeader = (line: string): string | undefined => {
  const trimmed = line.trim();

  return trimmed.length > 2 && trimmed.startsWith('[') && trimmed.endsWith(']')
    ? trimmed.slice(1, -1)
    : undefined;
};

/** A `key = value` line's key, its value, and where the value starts in the line. */
interface IniPair {
  readonly key: string;
  readonly value: string;
  readonly valueOffset: number;
}

// Why: a key runs to the line's first `=` and opens with no comment mark, as INI's readers take it.
const readPair = (line: string): IniPair | undefined => {
  const equals = line.indexOf(EQUALS);
  const key = line.slice(0, Math.max(equals, 0)).trim();
  const rest = line.slice(equals + 1);

  if (equals < 0 || key === '' || COMMENT_MARKS.includes(key.charAt(0))) {
    return;
  }

  return {
    key,
    value: rest.trim(),
    valueOffset: equals + 1 + rest.length - rest.trimStart().length,
  };
};

const readLine = (
  text: string,
  at: {
    start: number;
    section: string;
  },
): IniLine => {
  const end = TextLines.findLineEnd(text, at.start);
  const line = text.slice(at.start, end).replace(LINE_END, '');
  const header = readHeader(line);
  const pair = header === undefined ? readPair(line) : undefined;

  return {
    end,
    isHeader: header !== undefined,
    key: pair?.key,
    section: header ?? at.section,
    start: at.start,
    value: pair?.value ?? '',
    valueStart: at.start + (pair?.valueOffset ?? 0),
  };
};

// Why: a file is read by line: a header opens a section, and a `key = value` line sets a key of it.
const listLines = (text: string): readonly IniLine[] => {
  const lines: IniLine[] = [];
  let at = {
    section: PREAMBLE,
    start: 0,
  };

  while (at.start < text.length) {
    const line = readLine(text, at);

    lines.push(line);
    at = {
      section: line.section,
      start: line.end,
    };
  }

  return lines;
};

// Why: the keys before the first header are the section `''`, present once it holds a key.
const parse = (text: string): Parsed => {
  const sections = new Map<string, Map<string, YamlValue>>();

  for (const line of listLines(text)) {
    const held = sections.get(line.section) ?? new Map<string, YamlValue>();

    if (line.isHeader || line.key !== undefined) {
      sections.set(line.section, held);
    }

    if (line.key !== undefined) {
      held.set(line.key, readScalar(line.value));
    }
  }

  return FileText.parsed(new Map<string, YamlValue>(sections));
};

const writeScalar = (setting: YamlValue): string | undefined =>
  typeof setting === 'string' || typeof setting === 'number' || typeof setting === 'boolean'
    ? String(setting)
    : undefined;

const writePairs = (pairs: YamlMap, lineEnd: string): string | undefined => {
  const lines = [
    ...pairs,
  ].map(([key, setting]) => {
    const written = writeScalar(setting);

    return written === undefined ? undefined : `${key} = ${written}${lineEnd}`;
  });

  return lines.every((line) => line !== undefined) ? lines.join('') : undefined;
};

const writeSection = (name: string, pairs: YamlValue, lineEnd: string): string | undefined => {
  const written = pairs instanceof Map ? writePairs(pairs, lineEnd) : undefined;

  if (written === undefined) {
    return;
  }

  return name === PREAMBLE ? written : `[${name}]${lineEnd}${written}`;
};

// Why: an INI file holds sections of keys, its preamble the section `''` written first with no header.
const render = (tree: YamlValue): Rendered => {
  const entries =
    tree instanceof Map
      ? [
          ...tree,
        ]
      : [];
  const parts = entries
    .toSorted(([left], [right]) => Number(left !== PREAMBLE) - Number(right !== PREAMBLE))
    .map(([name, pairs]) => writeSection(name, pairs, '\n'));

  return tree instanceof Map && parts.every((part) => part !== undefined)
    ? FileText.rendered(parts.join('\n'))
    : FileText.unrendered;
};

const findPairs = (lines: readonly IniLine[], place: IniPlace): readonly IniLine[] =>
  lines.filter((line) => line.section === place.section && line.key === place.key);

const findHeaders = (lines: readonly IniLine[], section: string): readonly IniLine[] =>
  lines.filter((line) => line.isHeader && line.section === section);

interface Splicing {
  readonly lines: readonly IniLine[];
  readonly text: string;
}

const inserted = (
  text: string,
  at: {
    offset: number;
    lines: string;
  },
): EditSpliced =>
  FileText.editSpliced(TextLines.insertLines(text, at), [
    {
      end: at.offset,
      start: at.offset,
    },
  ]);

const insertPair = ({ lines, text }: Splicing, place: IniPlace, written: string): EditSpliced => {
  const [header] = findHeaders(lines, place.section);
  const last = lines
    .filter((line) => line.section === place.section && line.key !== undefined)
    .at(-1);
  const pair = `${place.key} = ${written}${TextLines.readLineEnd(text)}`;

  if (place.section !== PREAMBLE && header === undefined) {
    return FileText.notSpliced;
  }

  return inserted(text, {
    lines: pair,
    offset: last?.end ?? header?.end ?? 0,
  });
};

const setPair = (splicing: Splicing, place: IniPlace, setting: YamlValue): EditSpliced => {
  const pairs = findPairs(splicing.lines, place);
  const written = writeScalar(setting);
  const [pair] = pairs;

  if (written === undefined || pairs.length > 1) {
    return FileText.notSpliced;
  }

  if (pair === undefined) {
    return insertPair(splicing, place, written);
  }

  const span = {
    end: pair.valueStart + pair.value.length,
    start: pair.valueStart,
  };

  return FileText.editSpliced(
    TextLines.replace(splicing.text, {
      ...span,
      text: written,
    }),
    [
      span,
    ],
  );
};

// Why: a new section goes before the file's first section, after the preamble, so the project's own sections follow
// it; a new preamble goes at the top.
const addSection = ({ lines, text }: Splicing, section: string, pairs: YamlMap): EditSpliced => {
  const lineEnd = TextLines.readLineEnd(text);
  const written = writeSection(section, pairs, lineEnd);
  const first = lines.find((line) => line.isHeader);

  if (written === undefined) {
    return FileText.notSpliced;
  }

  return inserted(text, {
    lines: `${written}${first === undefined && section !== PREAMBLE ? '' : lineEnd}`,
    offset: section === PREAMBLE ? 0 : (first?.start ?? text.length),
  });
};

const removePair = ({ lines, text }: Splicing, place: IniPlace): EditSpliced => {
  const pairs = findPairs(lines, place);
  const [pair] = pairs;

  return pair === undefined || pairs.length > 1
    ? FileText.notSpliced
    : FileText.editSpliced(
        TextLines.replace(text, {
          end: pair.end,
          start: pair.start,
          text: '',
        }),
        [
          pair,
        ],
      );
};

const readPlace = (path: LeafPath): IniPlace | undefined => {
  const keys = path.flatMap((segment) =>
    'k' in segment
      ? [
          segment.k,
        ]
      : [],
  );
  const [section, key] = keys;

  return keys.length === 2 &&
    keys.length === path.length &&
    section !== undefined &&
    key !== undefined
    ? {
        key,
        section,
      }
    : undefined;
};

const readSection = (path: LeafPath): string | undefined => {
  const [segment] = path;

  return path.length === 1 && segment !== undefined && 'k' in segment ? segment.k : undefined;
};

// Why: a key in a section the file holds twice, or a key it holds twice, cannot be told apart, so it is refused.
const spliceIn = (splicing: Splicing, edit: Edit): EditSpliced => {
  if (edit.kind !== EditKind.Set && edit.kind !== EditKind.Remove) {
    return FileText.notSpliced;
  }

  const place = readPlace(edit.path);
  const section = readSection(edit.path);

  if (place !== undefined && findHeaders(splicing.lines, place.section).length < 2) {
    return edit.kind === EditKind.Remove
      ? removePair(splicing, place)
      : setPair(splicing, place, edit.value);
  }

  return edit.kind === EditKind.Set &&
    section !== undefined &&
    edit.value instanceof Map &&
    findHeaders(splicing.lines, section).length === 0 &&
    splicing.lines.every((line) => line.section !== section || line.key === undefined)
    ? addSection(splicing, section, edit.value)
    : FileText.notSpliced;
};

const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced =>
  spliceIn(
    {
      lines: listLines(text),
      text,
    },
    edit,
  );

const IniText: FormatText = {
  parse,
  render,
  spliceEdit,
};

export { IniText };
