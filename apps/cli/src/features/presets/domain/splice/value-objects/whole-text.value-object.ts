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

const parse = (text: string): Parsed => FileText.parsed(text);

const render = (tree: YamlValue): Rendered =>
  typeof tree === 'string' ? FileText.rendered(tree) : FileText.unrendered;

// Why: a whole text is one leaf, the empty path, owning every byte: it is set whole, or emptied when dropped.
const spliceEdit = ({ edit, text }: EditQuestion): EditSpliced => {
  const whole = [
    {
      end: text.length,
      start: 0,
    },
  ];

  if (edit.kind === EditKind.Set && edit.path.length === 0 && typeof edit.value === 'string') {
    return FileText.editSpliced(edit.value, whole);
  }

  return edit.kind === EditKind.Remove && edit.path.length === 0
    ? FileText.editSpliced('', whole)
    : FileText.notSpliced;
};

const WholeText: FormatText = {
  parse,
  render,
  spliceEdit,
};

export { WholeText };
