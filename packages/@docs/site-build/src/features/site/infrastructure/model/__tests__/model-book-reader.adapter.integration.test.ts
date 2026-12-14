import { enterRepository } from '../../../__tests__/repository.fixtures';
import { describeBookReader } from '../../../application/contracts/__tests__/book-reader.suite';
import { readStandardBook } from '../book.adapter';
import { buildBookPages, buildBookTerms } from '../book-pages.adapter';
import { createModelBookReader } from '../model-book-reader.adapter';
import { createBookFolderFixture } from './book.fixtures';

describeBookReader('the model book reader', () => {
  const { leave, repository } = enterRepository({
    files: createBookFolderFixture('packages/book-standard'),
  });
  const book = readStandardBook(repository.root);

  return {
    bookReader: createModelBookReader({
      docsRoute: repository.docsRoute,
      root: repository.root,
    }),
    leave,
    pages: buildBookPages(book, repository.docsRoute),
    terms: buildBookTerms(book, repository.docsRoute),
  };
});
