import type { YamlValue } from '@droneey/constitution-model';

import type { JsonText } from '../../application/contracts';
import type { Edit } from '../../domain/shared/value-objects';
import { EditKind } from '../../domain/shared/value-objects';
import type {
  EditQuestion,
  EditSpliced,
  Parsed,
  Rendered,
} from '../../domain/splice/value-objects';
import { FileText, RenderStatus } from '../../domain/splice/value-objects';
import { JsonEntries } from './jsonc-entries.utils';
import { JsonTree } from './jsonc-tree.utils';

const parse = (text: string): Parsed => {
  if (text.trim() === '') {
    return FileText.createParsed(new Map());
  }

  const node = JsonTree.parseNode(text);

  return node === undefined ? FileText.unparsed : FileText.createParsed(JsonTree.readNode(node));
};

// Why: a number JSON cannot hold, such as NaN or an infinity,
// is refused rather than written as null.
const render = (tree: YamlValue): Rendered => {
  const written = JsonTree.write(tree, {
    indent: '',
    layout: JsonTree.defaultLayout,
  });

  return written === undefined ? FileText.unrendered : FileText.createRendered(`${written}\n`);
};

const spliceIntoEmpty = (
  text: string,
  edit: Extract<
    Edit,
    {
      kind: EditKind.Set;
    }
  >,
): EditSpliced => {
  const [first] = edit.path;

  if (first === undefined || edit.path.length > 1 || !('key' in first)) {
    return FileText.notSpliced;
  }

  const rendered = render(
    new Map([
      [
        first.key,
        edit.value,
      ],
    ]),
  );

  return rendered.status === RenderStatus.Rendered
    ? FileText.createSpliced(rendered.text, [
        {
          end: text.length,
          start: 0,
        },
      ])
    : FileText.notSpliced;
};

const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  if (text.trim() === '') {
    return edit.kind === EditKind.Set ? spliceIntoEmpty(text, edit) : FileText.notSpliced;
  }

  return JsonEntries.spliceIn(
    {
      layout: JsonTree.readLayout(text),
      root: JsonTree.parseNode(text),
      text,
    },
    edit,
  );
};

const createJsoncText = (): JsonText => ({
  parse,
  render,
  spliceEdit,
});

export { createJsoncText };
