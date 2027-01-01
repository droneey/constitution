import { describe, expect, it } from 'bun:test';

import type { BookAnswers, BookFiles } from '../../../../../domain/book/value-objects';
import { buildBook, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createAnswerBook } from '../answer-book.use-case';

const answerBook = createAnswerBook(fakeLibrary.ports);

describe('createAnswerBook', () => {
  it.each<{
    readonly answers: BookAnswers;
    readonly condition: string;
    readonly library: readonly BookFiles[];
  }>([
    {
      answers: {
        candidates: [
          [
            'keep-plain',
            'keep-tiny',
          ],
        ],
        conceptsWithoutContent: [],
        reachedWithoutContent: [
          'keep-plain',
        ],
        unmetered: [
          'keep-tiny',
        ],
        unreached: [
          {
            about: 'std/function',
            isHeldWhole: false,
            rule: 'keep-tiny',
          },
        ],
      },
      condition: 'when the library holds the book it requires',
      library: [
        buildBook('std'),
      ],
    },
    {
      answers: {
        candidates: [],
        conceptsWithoutContent: [],
        reachedWithoutContent: [],
        unmetered: [
          'keep-tiny',
        ],
        unreached: [
          {
            about: 'std/code',
            isHeldWhole: false,
            rule: 'keep-plain',
          },
          {
            about: 'std/function',
            isHeldWhole: false,
            rule: 'keep-tiny',
          },
        ],
      },
      condition: 'when the library is empty',
      library: [],
    },
  ])(
    "should answer of the book's own rules by the concepts of the books it requires $condition",
    ({ answers, library }) => {
      // Act
      const answered = answerBook({
        book: buildBook('corp'),
        library,
      });

      // Assert
      expect(answered).toStrictEqual(answers);
    },
  );
});
