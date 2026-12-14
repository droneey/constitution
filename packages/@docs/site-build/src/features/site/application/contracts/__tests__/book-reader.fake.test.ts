import { describe, expect, it } from 'bun:test';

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
    leave: (): void => undefined,
    pages,
    terms,
  };
});

describe('createBookReaderFake', () => {
  it('should read an empty book when given none', () => {
    // Arrange
    const bookReader = createBookReaderFake();

    // Act
    const read = [
      bookReader.listPages(),
      bookReader.listTerms(),
    ];

    // Assert
    expect(read).toStrictEqual([
      [],
      [],
    ]);
  });

  it('should fail as the book it is given fails', () => {
    // Arrange
    const failure = new RangeError('unreadable');
    const bookReader = createBookReaderFake(failure);

    // Act
    const read = [
      bookReader.listPages,
      bookReader.listTerms,
    ].map((list) => {
      try {
        return list();
      } catch (error) {
        return error;
      }
    });

    // Assert
    expect(read).toStrictEqual([
      failure,
      failure,
    ]);
  });
});
