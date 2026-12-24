import { enterRepository } from '../../../__tests__/repository.fixtures';
import { describeBookReader } from '../../../application/contracts/__tests__/book-reader.suite';
import { readStandardBook } from '../book.adapter';
import { buildBookPages, buildBookTerms } from '../book-pages.adapter';
import { createModelBookReader } from '../model-book-reader.adapter';
import { bookFolderFixture } from './book.fixtures';

describeBookReader('the model book reader', () => {
  const repository = enterRepository(bookFolderFixture);
  const book = readStandardBook(repository.root);

  return {
    bookReader: createModelBookReader(repository),
    pages: buildBookPages(book, repository.docsRoute),
    terms: buildBookTerms(book, repository.docsRoute),
  };
});
