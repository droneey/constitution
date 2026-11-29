import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader } from '@droneey/constitution-model';

import { FileText } from '../../../domain/splice/value-objects';
import type { YamlText } from '../yaml-text.port';
import { createJsonTextFake } from './json-text.fake';

const reader = createYamlReader();

/** A YAML format that reads by the model's reader, writes YAML's JSON form, and refuses every edit. */
const createYamlTextFake = (): YamlText => ({
  parse: (text) => {
    const read = reader.read(text);

    // Why: a text of comments alone holds no setting yet, as the adapter reads it.
    const isEmpty = text
      .split('\n')
      .every((line) => line.trim() === '' || line.trimStart().startsWith('#'));

    if (!read.isRead) {
      return FileText.unparsed;
    }

    return FileText.parsed(read.value === undefined && isEmpty ? new Map() : read.value);
  },
  // Why: YAML reads JSON, so the JSON fake's text is YAML this fake reads back.
  render: (tree: YamlValue) => createJsonTextFake().render(tree),
  spliceEdit: () => FileText.notSpliced,
});

export { createYamlTextFake };
