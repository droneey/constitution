import type { Edit } from '../../../shared/value-objects';
import { ParseStatus, SpliceStatus } from '..';
import type { FormatText } from '../file-text.value-object';
import { Splice } from '../splice.value-object';

interface SpliceCase {
  readonly edits: readonly Edit[];
  readonly text: string;
}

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
      one?.status === SpliceStatus.Spliced &&
      Splice.checkKeepsOutside({
        after: one.text,
        before,
        owned: one.owned,
      })
      ? one.text
      : undefined;
  }, text);

  return spliced !== undefined && format.parse(spliced).status === ParseStatus.Parsed
    ? spliced
    : undefined;
};

export { spliceAll };
