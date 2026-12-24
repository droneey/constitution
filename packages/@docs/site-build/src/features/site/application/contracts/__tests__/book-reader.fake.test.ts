import { createBookPageFixture, createBookTermFixture } from '../../../__tests__/site.fixtures';
import { createBookReaderFake } from './book-reader.fake';
import { describeBookReader } from './book-reader.suite';

describeBookReader('the book reader fake', () => {
  const pages = [
    createBookPageFixture(),
  ];
  const terms = [
    createBookTermFixture(),
  ];

  return {
    bookReader: createBookReaderFake({
      pages,
      terms,
    }),
    pages,
    terms,
  };
});
