import {
  createCheckDeclaration,
  createCheckIsUnderData,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
  createYamlReader,
} from '@droneey/constitution-model';

import type { ModelQueries } from '../../application/contracts';

/** Creates the model's queries over its own YAML reader, as the model builds them. */
const createModelQueries = (): ModelQueries => {
  const ports = {
    yamlReader: createYamlReader(),
  };

  return {
    checkDeclaration: createCheckDeclaration(ports),
    checkIsUnderData: createCheckIsUnderData(ports),
    listMissingBooks: createListMissingBooks(ports),
    listUnitFiles: createListUnitFiles(ports),
    parseProjectAndLibrary: createParseProjectAndLibrary(ports),
  };
};

export { createModelQueries };
