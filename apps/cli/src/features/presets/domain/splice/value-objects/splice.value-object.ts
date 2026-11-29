import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../shared/value-objects';
import { Edit as Edits, LeafPath, Tree } from '../../shared/value-objects';
import type { FormatText, Span, Spliced } from './file-text.value-object';

/** A root file's text, the edits a write makes, and the tree they must give. */
interface SpliceQuestion {
  readonly edits: readonly Edit[];
  readonly target: YamlValue;
  readonly text: string;
}

const unspliced = (edit: Edit): Spliced => ({
  isSpliced: false,
  leaf: Edits.leafOf(edit),
});

const listKept = (text: string, owned: readonly Span[]): readonly string[] => {
  const spans = owned.toSorted((left, right) => left.start - right.start);

  return [
    ...spans.map((span, index) => text.slice(spans[index - 1]?.end ?? 0, span.start)),
    text.slice(spans.at(-1)?.end ?? 0),
  ];
};

// Why: every byte outside the spans an edit owns stays as it was, in its order: comments, quoting, layout (V#1, §5 10).
const checkKeepsOutside = (before: string, after: string, owned: readonly Span[]): boolean => {
  const kept = listKept(before, owned);
  const [first = '', ...rest] = kept;
  const last = rest.at(-1) ?? '';
  let at = first.length;

  if (
    !(after.startsWith(first) && after.endsWith(last)) ||
    after.length < first.length + last.length
  ) {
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

// Why: a splice whose text reads as another tree names the first edit whose leaf reads otherwise than the target.
const findFailingEdit = (
  format: FormatText,
  question: SpliceQuestion,
  text: string,
): Edit | undefined => {
  const parsed = format.parse(text);

  if (!parsed.isParsed) {
    return question.edits[0];
  }

  return (
    question.edits.find((edit) => {
      const leaf = Edits.leafOf(edit);
      const found = LeafPath.find(parsed.tree, leaf);
      const wanted = LeafPath.find(question.target, leaf);

      return (
        found.isFound !== wanted.isFound ||
        !Tree.checkIsEqual(
          found.isFound ? found.value : undefined,
          wanted.isFound ? wanted.value : undefined,
        )
      );
    }) ?? (Tree.checkIsEqual(parsed.tree, question.target) ? undefined : question.edits[0])
  );
};

/**
 * Splices a write's edits into a root file one by one, never writing it again: each edit may change only the spans
 * it owns, and the text must read as the target; otherwise the file refuses, naming the leaf that failed.
 */
const spliceAll = (format: FormatText, question: SpliceQuestion): Spliced => {
  let text = question.text;

  for (const edit of question.edits) {
    const spliced = format.spliceEdit({
      edit,
      text,
    });

    if (!(spliced.isSpliced && checkKeepsOutside(text, spliced.text, spliced.owned))) {
      return unspliced(edit);
    }

    text = spliced.text;
  }

  const failing = findFailingEdit(format, question, text);

  return failing === undefined
    ? {
        isSpliced: true,
        text,
      }
    : unspliced(failing);
};

const Splice = {
  checkKeepsOutside,
  run: spliceAll,
};

export { Splice };
