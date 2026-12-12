import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../shared/value-objects';
import { Edit as Edits, LeafPath, Tree } from '../../shared/value-objects';
import type { FormatText, Span, Spliced } from './file-text.value-object';
import { ParseStatus, SpliceStatus } from './file-text.value-object';

interface SpliceQuestion {
  readonly edits: readonly Edit[];
  readonly target: YamlValue;
  readonly text: string;
}

const createUnspliced = (edit: Edit): Spliced => ({
  status: SpliceStatus.Refused,
  leaf: Edits.readLeaf(edit),
});

const listKept = (text: string, owned: readonly Span[]): readonly string[] => {
  const spans = owned.toSorted((left, right) => left.start - right.start);

  return [
    ...spans.map((span, index) => text.slice(spans[index - 1]?.end ?? 0, span.start)),
    text.slice(spans.at(-1)?.end ?? 0),
  ];
};

interface TextChange {
  readonly after: string;
  readonly before: string;
  readonly owned: readonly Span[];
}

const checkKeepsOutside = ({ after, before, owned }: TextChange): boolean => {
  const kept = listKept(before, owned);
  // Stryker disable next-line StringLiteral: the kept pieces are never empty, the one past the last span at least
  const [first = '', ...rest] = kept;
  const last = rest.at(-1) ?? '';
  let at = first.length;

  if (!(after.startsWith(first) && after.endsWith(last))) {
    return false;
  }

  for (const piece of rest.slice(0, -1)) {
    const found = after.indexOf(piece, at);

    if (found < 0) {
      return false;
    }

    at = found + piece.length;
  }

  return at <= after.length - last.length;
};

// Why: a find is compared whole, its status and value as a map,
// so a leaf found differs from one missing.
const findFailingEdit = (
  format: FormatText,
  question: SpliceQuestion,
  text: string,
): Edit | undefined => {
  const parsed = format.parse(text);

  if (parsed.status !== ParseStatus.Parsed) {
    return question.edits[0];
  }

  return (
    question.edits.find((edit) => {
      const leaf = Edits.readLeaf(edit);

      return !Tree.checkIsEqual(
        new Map(Object.entries(LeafPath.find(parsed.tree, leaf))),
        new Map(Object.entries(LeafPath.find(question.target, leaf))),
      );
    }) ?? (Tree.checkIsEqual(parsed.tree, question.target) ? undefined : question.edits[0])
  );
};

const spliceAll = (format: FormatText, question: SpliceQuestion): Spliced => {
  let text = question.text;

  for (const edit of question.edits) {
    const spliced = format.spliceEdit({
      edit,
      text,
    });

    if (
      !(
        spliced.status === SpliceStatus.Spliced &&
        checkKeepsOutside({
          after: spliced.text,
          before: text,
          owned: spliced.owned,
        })
      )
    ) {
      return createUnspliced(edit);
    }

    text = spliced.text;
  }

  const failing = findFailingEdit(format, question, text);

  return failing === undefined
    ? {
        status: SpliceStatus.Spliced,
        text,
      }
    : createUnspliced(failing);
};

const Splice = {
  checkKeepsOutside,
  run: spliceAll,
};

export { Splice };
