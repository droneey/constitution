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

const parse = (text: string): Parsed => {
  const lines = TextLines.listLines(text);

  return TextLines.checkIsConflicted(lines)
    ? FileText.unparsed
    : FileText.createParsed(lines.map((line) => line.text));
};

const render = (tree: YamlValue): Rendered => {
  if (!Array.isArray(tree)) {
    return FileText.unrendered;
  }

  const lines = tree.map(TextLines.writeItem);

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
  const offset = TextLines.listLines(text)[at.index]?.start ?? text.length;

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

// Why: a removed last line with no end of line takes the end of line before it,
// so no blank line is left.
const removeLine = (text: string, index: number): EditSpliced => {
  const lines = TextLines.listLines(text);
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
    const line = TextLines.writeItem(edit.value);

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
