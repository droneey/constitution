import type { BookReaderPort } from '../../application/contracts';
import { AbsolutePath } from '../../domain/source/value-objects';
import { readStandardBook } from './book.adapter';
import { buildBookPages, buildBookTerms } from './book-pages.adapter';

interface ModelBookReaderSettings {
  readonly docsRoute: string;
  readonly root: string;
}

/** @throws {InvalidValueError} when the repository's root is not an absolute path */
const createModelBookReader = ({ docsRoute, root }: ModelBookReaderSettings): BookReaderPort => {
  const repositoryRoot = AbsolutePath.create(root);

  return {
    listPages: () => buildBookPages(readStandardBook(repositoryRoot), docsRoute),
    listTerms: () => buildBookTerms(readStandardBook(repositoryRoot), docsRoute),
  };
};

export { createModelBookReader };
