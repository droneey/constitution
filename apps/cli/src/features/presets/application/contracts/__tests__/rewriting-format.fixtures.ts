import type { YamlValue } from '@droneey/constitution-model';

import { Edit as Edits, Tree } from '../../../domain/shared/value-objects';
import type { FormatText, Parsed, Rendered } from '../../../domain/splice/value-objects';
import { FileText, ParseStatus, RenderStatus } from '../../../domain/splice/value-objects';

interface PlainCodec {
  readonly checkIsRefusal: (error: unknown) => boolean;
  readonly read: (text: string) => unknown;
  readonly write: (plain: unknown) => string;
}

// Why: a fake writes the file again whole, owning every byte,
// so the splice's own checks pass unchanged.
const createRewritingFormat = (codec: PlainCodec): FormatText => {
  const attempt = <TAnswer>(step: () => TAnswer, refused: TAnswer): TAnswer => {
    try {
      return step();
    } catch (error) {
      if (codec.checkIsRefusal(error)) {
        return refused;
      }

      throw error;
    }
  };

  const parse = (text: string): Parsed =>
    text.trim() === ''
      ? FileText.createParsed(new Map())
      : attempt(
          () => FileText.createParsed(Tree.convertFromPlain(codec.read(text))),
          FileText.unparsed,
        );

  const render = (tree: YamlValue): Rendered =>
    attempt(
      () => FileText.createRendered(codec.write(Tree.convertToPlain(tree))),
      FileText.unrendered,
    );

  return {
    parse,
    render,
    spliceEdit: ({ edit, text }) => {
      const parsed = parse(text);
      const rendered =
        parsed.status === ParseStatus.Parsed &&
        parsed.tree instanceof Map &&
        Edits.readLeaf(edit).length > 0
          ? render(Edits.apply(parsed.tree, edit))
          : FileText.unrendered;

      return rendered.status === RenderStatus.Rendered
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
