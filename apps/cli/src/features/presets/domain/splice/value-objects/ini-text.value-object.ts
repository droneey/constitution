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

const LINE_END = /\r?\n/;

const WHOLE_NUMBER = /^\d+$/;

const KEY_START = /^[^#;]/;

const EQUALS = '=';

const PREAMBLE = '';

interface IniLine {
  readonly end: number;
  readonly isHeader: boolean;
  readonly key: string | undefined;
  readonly section: string;
  readonly start: number;
  readonly value: string;
  readonly valueStart: number;
}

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

// Why: a header is read by its ends, never by a pattern, so a long line cannot slow it.
const readHeader = (line: string): string | undefined => {
  const trimmed = line.trim();

  return trimmed.length > 2 && trimmed.startsWith('[') && trimmed.endsWith(']')
    ? trimmed.slice(1, -1)
    : undefined;
};

interface IniPair {
  readonly key: string;
  readonly value: string;
  readonly valueOffset: number;
}

// Why: a key runs to the line's first `=` and opens with no comment mark, as INI's readers take it;
// a line with no `=` holds the empty key, which opens with no mark at all.
const readPair = (line: string): IniPair | undefined => {
  const equals = line.indexOf(EQUALS);
  const key = line.slice(0, Math.max(equals, 0)).trim();
  const rest = line.slice(equals + 1);

  if (!KEY_START.test(key)) {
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
    // Stryker disable next-line StringLiteral: a line with no key has no value anything reads
    value: pair?.value ?? '',
    valueStart: at.start + (pair?.valueOffset ?? 0),
  };
};

const listLines = (text: string): readonly IniLine[] => {
  // Stryker disable next-line ArrayDeclaration: a stray item holds no header and no key, so no reader tells it apart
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

  return FileText.createParsed(new Map<string, YamlValue>(sections));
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

interface SectionText {
  readonly lineEnd: string;
  readonly name: string;
  readonly pairs: YamlValue;
}

const writeSection = ({ lineEnd, name, pairs }: SectionText): string | undefined => {
  const written = pairs instanceof Map ? writePairs(pairs, lineEnd) : undefined;

  if (written === undefined) {
    return;
  }

  return name === PREAMBLE ? written : `[${name}]${lineEnd}${written}`;
};

const render = (tree: YamlValue): Rendered => {
  if (!(tree instanceof Map)) {
    return FileText.unrendered;
  }

  const entries = [
    ...tree,
  ];
  const parts = [
    ...entries.filter(([name]) => name === PREAMBLE),
    ...entries.filter(([name]) => name !== PREAMBLE),
  ].map(([name, pairs]) =>
    writeSection({
      lineEnd: '\n',
      name,
      pairs,
    }),
  );

  return parts.every((part) => part !== undefined)
    ? FileText.createRendered(parts.join('\n'))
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

const createInserted = (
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

  return createInserted(text, {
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

const insertSection = ({ lines, text }: Splicing, section: string, pairs: YamlMap): EditSpliced => {
  const lineEnd = TextLines.readLineEnd(text);
  const written = writeSection({
    lineEnd,
    name: section,
    pairs,
  });
  const first = lines.find((line) => line.isHeader);

  if (written === undefined) {
    return FileText.notSpliced;
  }

  return createInserted(text, {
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
    // Stryker disable next-line ConditionalExpression: two keys are both defined; the check only narrows their type
    section !== undefined &&
    // Stryker disable next-line ConditionalExpression: two keys are both defined; the check only narrows their type
    key !== undefined
    ? {
        key,
        section,
      }
    : undefined;
};

const readSection = (path: LeafPath): string | undefined => {
  const [segment, ...rest] = path;

  return segment !== undefined && rest.length === 0 && 'k' in segment ? segment.k : undefined;
};

// Why: a key in a section the file holds twice, or a key it holds twice, cannot be told apart,
// so it is refused.
const spliceIn = (splicing: Splicing, edit: Edit): EditSpliced => {
  if (edit.kind !== EditKind.Set && edit.kind !== EditKind.Remove) {
    return FileText.notSpliced;
  }

  const place = readPlace(edit.path);
  const isPlaced = place !== undefined && findHeaders(splicing.lines, place.section).length < 2;

  if (edit.kind === EditKind.Remove) {
    return isPlaced ? removePair(splicing, place) : FileText.notSpliced;
  }

  if (isPlaced) {
    return setPair(splicing, place, edit.value);
  }

  const section = readSection(edit.path);

  return section !== undefined &&
    edit.value instanceof Map &&
    findHeaders(splicing.lines, section).length === 0 &&
    splicing.lines.every((line) => line.section !== section || line.key === undefined)
    ? insertSection(splicing, section, edit.value)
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

const IniText = {
  parse,
  render,
  spliceEdit,
} satisfies FormatText;

export { IniText };
