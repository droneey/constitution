import type { Edit } from '../../../shared/value-objects';
import { ParseStatus, SpliceStatus } from '..';
import type { EditSpliced, FormatText, Span } from '../file-text.value-object';
import { FileText } from '../file-text.value-object';
import { Splice } from '../splice.value-object';
import type { Replacement } from '../text-lines.value-object';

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

const replaceAt = (start: number, end: number, text: string): Replacement => ({
  end,
  start,
  text,
});

const buildSpliced = (text: string, ...owned: readonly Span[]): EditSpliced =>
  FileText.createSpliced(text, owned);

export { buildSpliced, replaceAt, spliceAll };
