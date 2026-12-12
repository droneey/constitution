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
import type { Line } from './text-lines.value-object';
import { TextLines } from './text-lines.value-object';

const FENCE = /^\s*(`{3,}|~{3,})/;

const CLOSING_FENCE = /^\s*(`{3,}|~{3,})\s*$/;

const BLANK_END = /(?:^|\n)[ \t]*\r?\n$/;

interface Block {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

const checkCloses = (line: Line, fence: string): boolean => {
  const closing = CLOSING_FENCE.exec(line.text)?.[1];

  return closing !== undefined && closing[0] === fence[0] && closing.length >= fence.length;
};

// Why: CommonMark reads a soft line break as a space, so a paragraph a formatter re-wraps keeps its
// text.
const writeBlockText = (run: readonly Line[], isFenced: boolean): string =>
  isFenced
    ? run.map((line) => line.text).join('\n')
    : run.map((line) => line.text.trim()).join(' ');

const listBlocks = (lines: readonly Line[]): readonly Block[] => {
  const blocks: Block[] = [];
  let run: Line[] = [];
  let fence: string | undefined;
  const close = (): void => {
    const [first, ...rest] = run;

    if (first !== undefined) {
      blocks.push({
        end: (rest.at(-1) ?? first).end,
        start: first.start,
        text: writeBlockText(run, fence !== undefined),
      });
    }

    run = [];
    fence = undefined;
  };

  for (const line of lines) {
    const opening = FENCE.exec(line.text)?.[1];

    if (fence !== undefined) {
      run.push(line);

      if (checkCloses(line, fence)) {
        close();
      }
    } else if (opening !== undefined) {
      close();
      fence = opening;
      run.push(line);
    } else if (line.text.trim() === '') {
      close();
    } else {
      run.push(line);
    }
  }

  close();

  return blocks;
};

const parse = (text: string): Parsed => {
  const lines = TextLines.listLines(text);

  return TextLines.checkIsConflicted(lines)
    ? FileText.unparsed
    : FileText.createParsed(listBlocks(lines).map((block) => block.text));
};

const render = (tree: YamlValue): Rendered => {
  if (!Array.isArray(tree)) {
    return FileText.unrendered;
  }

  const blocks = tree.map(TextLines.writeItem);

  return blocks.every((block) => block !== undefined)
    ? FileText.createRendered(blocks.map((block) => `${block}\n`).join('\n'))
    : FileText.unrendered;
};

const insertBlock = (
  text: string,
  at: {
    block: string;
    index: number;
  },
): EditSpliced => {
  const next = listBlocks(TextLines.listLines(text))[at.index];
  const offset = next?.start ?? text.length;
  const before = text.slice(0, offset);
  const lineEnd = TextLines.readLineEnd(text);
  // Why: a block joins the one above it unless a blank line or the file's start parts them.
  const opening = before === '' || BLANK_END.test(before) ? '' : lineEnd;
  const closing = next === undefined ? '' : lineEnd;

  return FileText.editSpliced(
    TextLines.insertLines(text, {
      lines: `${opening}${at.block.replaceAll('\n', lineEnd)}${lineEnd}${closing}`,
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

// Why: a block goes with the blank lines after it, the last with those before it, so no blank line
// is doubled or left at the end.
const removeBlock = (text: string, index: number): EditSpliced => {
  const blocks = listBlocks(TextLines.listLines(text));
  const block = blocks[index];
  const previous = blocks[index - 1];
  const next = blocks[index + 1];

  if (block === undefined) {
    return FileText.notSpliced;
  }

  const span = {
    end: next?.start ?? text.length,
    start: next === undefined && previous !== undefined ? previous.end : block.start,
  };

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
    const block = TextLines.writeItem(edit.value);

    return block === undefined
      ? FileText.notSpliced
      : insertBlock(text, {
          block,
          index: edit.index,
        });
  }

  return edit.kind === EditKind.RemoveItem && edit.list.length === 0
    ? removeBlock(text, edit.index)
    : FileText.notSpliced;
};

const MarkdownText = {
  parse,
  render,
  spliceEdit,
} satisfies FormatText;

export { MarkdownText };
