import type { YamlValue } from '@droneey/constitution-model';

import type { JsonText } from '../../application/contracts';
import { EditKind } from '../../domain/shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  Parsed,
  Rendered,
} from '../../domain/splice/value-objects';
import { FileText } from '../../domain/splice/value-objects';
import { JsonEntries } from './jsonc-entries.utils';
import { JsonTree } from './jsonc-tree.utils';

// Why: an empty file holds no setting yet, so it reads as an empty map the books' leaves go into.
const parse = (text: string): Parsed => {
  if (text.trim() === '') {
    return FileText.parsed(new Map());
  }

  const node = JsonTree.parseNode(text);

  return node === undefined ? FileText.unparsed : FileText.parsed(JsonTree.readNode(node));
};

// Why: a number JSON cannot hold, such as NaN or an infinity, is refused rather than written as null.
const render = (tree: YamlValue): Rendered => {
  const written = JsonTree.write(tree, {
    indent: '',
    layout: JsonTree.defaultLayout,
  });

  return written === undefined ? FileText.unrendered : FileText.rendered(`${written}\n`);
};

// Why: an empty file takes the books' first key as a whole new map, there being no byte of the project's to keep.
const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  const root = text.trim() === '' ? undefined : JsonTree.parseNode(text);

  const [first] = edit.kind === EditKind.Set && edit.path.length === 1 ? edit.path : [];

  if (text.trim() === '' && first !== undefined && 'k' in first && edit.kind === EditKind.Set) {
    const rendered = render(
      new Map([
        [
          first.k,
          edit.value,
        ],
      ]),
    );

    return rendered.isRendered
      ? FileText.editSpliced(rendered.text, [
          {
            end: text.length,
            start: 0,
          },
        ])
      : FileText.notSpliced;
  }

  return root === undefined
    ? FileText.notSpliced
    : JsonEntries.spliceIn(
        {
          layout: JsonTree.readLayout(text),
          root,
          text,
        },
        edit,
      );
};

/**
 * Creates the JSON format over `jsonc-parser`, comments and trailing commas read: it splices by its nodes' offsets,
 * writing each new entry in the file's own layout, and never writes a file again.
 */
const createJsoncText = (): JsonText => ({
  parse,
  render,
  spliceEdit,
});

export { createJsoncText };
