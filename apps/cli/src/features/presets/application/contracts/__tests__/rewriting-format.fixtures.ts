import type { YamlValue } from '@droneey/constitution-model';

import { Edit as Edits, Tree } from '../../../domain/shared/value-objects';
import type { FormatText, Parsed, Rendered } from '../../../domain/splice/value-objects';
import { FileText } from '../../../domain/splice/value-objects';

/** How a fake reads a text into plain values and writes them back, each throwing on what its format refuses. */
interface PlainCodec {
  readonly isRefusal: (error: unknown) => boolean;
  readonly read: (text: string) => unknown;
  readonly write: (plain: unknown) => string;
}

// Why: a fake splices by writing the file again whole, owning every byte, so the splice's own checks pass unchanged;
// like each adapter, it edits a key or an item of a file whose top is a map, never the file whole.
const createRewritingFormat = (codec: PlainCodec): FormatText => {
  const attempt = <TAnswer>(step: () => TAnswer, refused: TAnswer): TAnswer => {
    try {
      return step();
    } catch (error) {
      if (codec.isRefusal(error)) {
        return refused;
      }

      throw error;
    }
  };

  const parse = (text: string): Parsed =>
    text.trim() === ''
      ? FileText.parsed(new Map())
      : attempt(() => FileText.parsed(Tree.fromPlain(codec.read(text))), FileText.unparsed);

  const render = (tree: YamlValue): Rendered =>
    attempt(() => FileText.rendered(codec.write(Tree.toPlain(tree))), FileText.unrendered);

  return {
    parse,
    render,
    spliceEdit: ({ edit, text }) => {
      const parsed = parse(text);
      const rendered =
        parsed.isParsed && parsed.tree instanceof Map && Edits.leafOf(edit).length > 0
          ? render(Edits.apply(parsed.tree, edit))
          : FileText.unrendered;

      return rendered.isRendered
        ? FileText.editSpliced(rendered.text, [
            {
              end: text.length,
              start: 0,
            },
          ])
        : FileText.notSpliced;
    },
  };
};

export { createRewritingFormat };
