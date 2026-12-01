import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader, YamlReadStatus } from '@droneey/constitution-model';

import { FileText } from '../../../domain/splice/value-objects';
import type { YamlText } from '../yaml-text.port';
import { createJsonTextFake } from './json-text.fake';

const reader = createYamlReader();

const createYamlTextFake = (): YamlText => ({
  parse: (text) => {
    const read = reader.read(text);

    const isCommentsOnly = text
      .split('\n')
      .every((line) => line.trim() === '' || line.trimStart().startsWith('#'));

    if (read.status === YamlReadStatus.Refused) {
      return FileText.unparsed;
    }

    return FileText.createParsed(
      read.value === undefined && isCommentsOnly ? new Map() : read.value,
    );
  },
  // Why: YAML reads JSON, so the JSON fake's text is YAML this fake reads back.
  render: (tree: YamlValue) => createJsonTextFake().render(tree),
  spliceEdit: () => FileText.notSpliced,
});

export { createYamlTextFake };
