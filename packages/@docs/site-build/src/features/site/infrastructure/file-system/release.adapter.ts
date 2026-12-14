import { readFileSync } from 'node:fs';

import { bookManifestPath } from '../../domain/source/constants';
import { manifestDto } from './dtos';
import { readFileValue } from './file-value.adapter';
import type { Repository } from './repository.adapter';
import { resolveRepositoryPath } from './repository.adapter';

/** @throws {SourceError} when the standard book's package names no release version */
const readRelease = (repository: Repository): string =>
  readFileValue({
    dto: manifestDto,
    parseYamlOrJson: () =>
      // Stryker disable next-line StringLiteral: JSON.parse reads a buffer as its text, so the file parses with no encoding named
      JSON.parse(readFileSync(resolveRepositoryPath(repository, bookManifestPath), 'utf8')),
    filePath: bookManifestPath,
  }).version;

export { readRelease };
