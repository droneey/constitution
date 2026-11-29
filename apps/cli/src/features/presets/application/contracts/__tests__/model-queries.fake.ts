import {
  createCheckDeclaration,
  createCheckIsUnderData,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
  createYamlReader,
} from '@droneey/constitution-model';

import type { ModelQueries } from '../model-queries.port';

/** The model's queries, which are pure, with any of them answered otherwise by the case. */
const createModelQueriesFake = (overrides: Partial<ModelQueries> = {}): ModelQueries => {
  const ports = {
    yamlReader: createYamlReader(),
  };

  return {
    checkDeclaration: createCheckDeclaration(ports),
    checkIsUnderData: createCheckIsUnderData(ports),
    listMissingBooks: createListMissingBooks(ports),
    listUnitFiles: createListUnitFiles(ports),
    parseProjectAndLibrary: createParseProjectAndLibrary(ports),
    ...overrides,
  };
};

export { createModelQueriesFake };
