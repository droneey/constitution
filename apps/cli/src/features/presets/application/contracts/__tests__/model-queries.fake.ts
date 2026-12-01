import {
  createCheckDeclaration,
  createCheckIsExcluded,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
  createReadBookId,
  createReadUnitHooks,
  createYamlReader,
} from '@droneey/constitution-model';

import type { ModelQueries } from '../model-queries.port';

const createModelQueriesFake = (overrides: Partial<ModelQueries> = {}): ModelQueries => {
  const ports = {
    yamlReader: createYamlReader(),
  };

  return {
    checkDeclaration: createCheckDeclaration(ports),
    checkIsExcluded: createCheckIsExcluded(ports),
    listMissingBooks: createListMissingBooks(ports),
    listUnitFiles: createListUnitFiles(ports),
    parseProjectAndLibrary: createParseProjectAndLibrary(ports),
    readBookId: createReadBookId(ports),
    readUnitHooks: createReadUnitHooks(ports),
    ...overrides,
  };
};

export { createModelQueriesFake };
