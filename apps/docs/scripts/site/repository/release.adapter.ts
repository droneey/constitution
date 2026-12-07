import { readFileSync } from 'node:fs';

import { readFileValue } from './file-value.adapter';
import { manifestModel } from './models';
import { resolveRepositoryPath } from './repository.adapter';
import { bookManifestPath } from './repository.constants';

/** @throws {SourceError} when the standard book's package names no release version */
const readRelease = (): string =>
  readFileValue({
    model: manifestModel,
    parseYamlOrJson: () =>
      // Stryker disable next-line StringLiteral: JSON.parse reads a buffer as its text, so the file parses with no encoding named
      JSON.parse(readFileSync(resolveRepositoryPath(bookManifestPath), 'utf8')),
    filePath: bookManifestPath,
  }).version;

export { readRelease };
