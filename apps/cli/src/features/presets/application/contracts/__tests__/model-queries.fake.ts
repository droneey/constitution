import {
  createCheckBook,
  createCheckDeclaration,
  createCheckIsExcluded,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
  createReadBookId,
  createReadUnitHooks,
  createYamlReader,
  FindingReason,
  GrammarStatus,
} from '@droneey/constitution-model';

import type { BookQueries } from '../book-queries.port';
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

const createBookQueriesFake = (): BookQueries => ({
  checkBook: createCheckBook({
    // Why: a use case's books read no syntax, so the fake holds no parser.
    syntaxTrees: {
      read: () => ({
        refusal: FindingReason.GrammarNotWasm,
        status: GrammarStatus.Refused,
      }),
    },
    yamlReader: createYamlReader(),
  }),
});

export { createBookQueriesFake, createModelQueriesFake };
