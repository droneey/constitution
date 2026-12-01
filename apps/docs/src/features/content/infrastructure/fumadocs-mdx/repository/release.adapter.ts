import { readFileSync } from 'node:fs';

import { fileValueOf } from './file-value.adapter';
import { manifestModel } from './models';
import { inRepository } from './repository.adapter';
import { bookManifestPath } from './repository.constants';

/** @throws {SourceError} when the standard book's package names no release version */
const releaseOf = (): string =>
  fileValueOf({
    model: manifestModel,
    parseYamlOrJson: () =>
      // Stryker disable next-line StringLiteral: JSON.parse reads a buffer as its text, so the file parses with no encoding named
      JSON.parse(readFileSync(inRepository(bookManifestPath), 'utf8')),
    filePath: bookManifestPath,
  }).version;

export { releaseOf };
