import type { Edit } from '../../../shared/value-objects';
import type { FormatText } from '../file-text.value-object';
import { Splice } from '../splice.value-object';

/** A text and the edits a case splices into it, in order. */
interface SpliceCase {
  readonly edits: readonly Edit[];
  readonly text: string;
}

/** Splices a case's edits one by one, each kept to the bytes it owns, into a text its format reads; else none. */
const spliceAll = (format: FormatText, { edits, text }: SpliceCase): string | undefined => {
  const spliced = edits.reduce<string | undefined>((before, edit) => {
    const one =
      before === undefined
        ? undefined
        : format.spliceEdit({
            edit,
            text: before,
          });

    return before !== undefined &&
      one?.isSpliced === true &&
      Splice.checkKeepsOutside(before, one.text, one.owned)
      ? one.text
      : undefined;
  }, text);

  return spliced !== undefined && format.parse(spliced).isParsed ? spliced : undefined;
};

export { spliceAll };
