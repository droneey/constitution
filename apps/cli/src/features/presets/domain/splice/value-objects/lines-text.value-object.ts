import type { YamlValue } from '@droneey/constitution-model';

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

// Why: a merge git left unresolved is no list of the project's items; reading its markers as items would hide it.
const CONFLICT_MARKER = /^(?:<{7}|={7}|>{7}|\|{7})(?: |$)/;

interface Line {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

const listLines = (text: string): readonly Line[] => {
  const lines: Line[] = [];
  let start = 0;

  while (start < text.length) {
    const end = TextLines.findLineEnd(text, start);

    lines.push({
      end,
      start,
      text: text.slice(start, end).replace(/\r?\n/, ''),
    });
    start = end;
  }

  return lines;
};

const parse = (text: string): Parsed => {
  const lines = listLines(text).map((line) => line.text);

  return lines.some((line) => CONFLICT_MARKER.test(line))
    ? FileText.unparsed
    : FileText.createParsed(lines);
};

const writeItem = (listed: YamlValue): string | undefined =>
  typeof listed === 'string' || typeof listed === 'number' || typeof listed === 'boolean'
    ? String(listed)
    : undefined;

const render = (tree: YamlValue): Rendered => {
  if (!Array.isArray(tree)) {
    return FileText.unrendered;
  }

  const lines = tree.map(writeItem);

  return lines.every((line) => line !== undefined)
    ? FileText.createRendered(lines.map((line) => `${line}\n`).join(''))
    : FileText.unrendered;
};

const insertLine = (
  text: string,
  at: {
    index: number;
    line: string;
  },
): EditSpliced => {
  const offset = listLines(text)[at.index]?.start ?? text.length;

  return FileText.editSpliced(
    TextLines.insertLines(text, {
      lines: `${at.line}${TextLines.readLineEnd(text)}`,
      offset,
    }),
    [
      {
        end: offset,
        start: offset,
      },
    ],
  );
};

// Why: a removed last line with no end of line takes the end of line before it, so no blank line is left.
const removeLine = (text: string, index: number): EditSpliced => {
  const lines = listLines(text);
  const line = lines[index];
  const previous = lines[index - 1];

  if (line === undefined) {
    return FileText.notSpliced;
  }

  const span =
    line.end === text.length && !text.endsWith('\n') && previous !== undefined
      ? {
          end: line.end,
          start: previous.start + previous.text.length,
        }
      : line;

  return FileText.editSpliced(
    TextLines.replace(text, {
      ...span,
      text: '',
    }),
    [
      span,
    ],
  );
};

const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  if (edit.kind === EditKind.InsertItem && edit.list.length === 0) {
    const line = writeItem(edit.value);

    return line === undefined
      ? FileText.notSpliced
      : insertLine(text, {
          index: edit.index,
          line,
        });
  }

  return edit.kind === EditKind.RemoveItem && edit.list.length === 0
    ? removeLine(text, edit.index)
    : FileText.notSpliced;
};

const LinesText = {
  parse,
  render,
  spliceEdit,
} satisfies FormatText;

export { LinesText };
