import { join } from 'node:path';

import type { BookFiles, ReadBook, Statement } from '@droneey/constitution-model';
import {
  createReadBook,
  createReadStatements,
  createYamlReader,
  describeFinding,
} from '@droneey/constitution-model';
import { readBookFolder } from '@droneey/constitution-model/book-folder';

import { PATH_SEPARATOR } from '../../domain/shared/constants';
import { bookFolderPath } from '../../domain/source/constants';
import { SourceError, SourceFailure } from '../../domain/source/errors';
import type { AbsolutePath } from '../../domain/source/value-objects';

interface SiteBook {
  readonly id: string;
  readonly read: ReadBook;
  readonly statements: readonly Statement[];
}

/** @throws {SourceError} when reading the book finds any breach of the model's laws */
const readSiteBook = (files: BookFiles): SiteBook => {
  const reading = {
    yamlReader: createYamlReader(),
  };
  const read = createReadBook(reading)(files);

  if (read.findings.length > 0) {
    throw new SourceError({
      code: SourceFailure.BookUnreadable,
      details: {
        findings: read.findings.map(describeFinding),
        path: files.name,
      },
    });
  }

  // Stryker disable next-line OptionalChaining: a book read with no finding has its book.yaml
  const id = read.book?.id ?? files.name;
  const answer = createReadStatements(reading)({
    library: [
      files,
    ],
    rules: read.rules.map((rule) => `${id}${PATH_SEPARATOR}${rule.id}`),
    unit: undefined,
  });
  // Stryker disable next-line ArrayDeclaration,StringLiteral: only a unit's declaration is refused, and the book is read in none
  const statements = 'status' in answer ? [] : answer;

  return {
    id,
    read,
    statements,
  };
};

/** @throws {SourceError} when `packages/book-standard` is absent, or reading it finds any breach */
const readStandardBook = (root: AbsolutePath): SiteBook => {
  const files = readBookFolder(join(root, bookFolderPath), bookFolderPath);

  if (files === undefined) {
    throw new SourceError({
      code: SourceFailure.BookUnreadable,
      details: {
        findings: [],
        path: bookFolderPath,
      },
    });
  }

  return readSiteBook(files);
};

export type { SiteBook };
export { readStandardBook };
