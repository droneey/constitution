import { describe, expect, it } from 'bun:test';

import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { Placed } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookWords } from '../book-words.value-object';
import { WordIndex } from '../word-index.value-object';
import { bookWordsOf, conceptRecordOf } from './vocabulary.fixtures';

const chapterFile = {
  yaml: mapOf({
    requires: [],
    sets: mapOf({}),
  }),
};

const vocabularyFile = {
  yaml: emptyVocabulary,
};

const read = readBookOf('std', {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/chapter.yaml': chapterFile,
  'core/markers.yaml': {
    yaml: [],
  },
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'code',
          definition: '**Code** is written for a machine.',
        }),
        conceptOf({
          id: 'function',
          kindOf: 'code',
          with: [
            'python',
            'unknown',
          ],
          definition: 'A **function** is code that takes inputs.',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
  'languages/@python/chapter.yaml': chapterFile,
  'languages/@python/markers.yaml': {
    yaml: [],
  },
  'languages/@python/vocabulary.yaml': vocabularyFile,
});

const words = bookWordsOf([
  conceptRecordOf({
    id: 'artefact',
    preferred: 'artefact',
  }),
  conceptRecordOf({
    id: 'code',
    kindOf: 'artefact',
    preferred: 'code',
  }),
  conceptRecordOf({
    id: 'function',
    kindOf: 'code',
    preferred: 'function',
  }),
  conceptRecordOf({
    id: 'test',
    preferred: 'test',
  }),
]);

describe('BookWords.create', () => {
  it("should place each concept in its book, with only the chapters the shelf holds among its with's", () => {
    // Act
    const created = BookWords.create(read, BookValues.create(read));

    // Assert
    expect(created.placed).toStrictEqual(
      new Map<string, Placed>([
        [
          'code',
          {
            book: bookIdOf('std'),
            home: ChapterId.of('core'),
            ruleConditions: new Set(),
            slice: undefined,
            with: new Set(),
          },
        ],
        [
          'function',
          {
            book: bookIdOf('std'),
            home: ChapterId.of('core'),
            ruleConditions: new Set(),
            slice: undefined,
            with: new Set([
              ChapterId.of('python'),
            ]),
          },
        ],
      ]),
    );
  });

  it("should index the book's words and keep its concepts and their graph", () => {
    // Arrange
    const values = BookValues.create(read);

    // Act
    const created = BookWords.create(read, values);

    // Assert
    expect([
      created.book,
      [
        ...created.concepts.keys(),
      ],
      created.graph,
      WordIndex.resolveWord(created.index, 'functions', () => true),
    ]).toStrictEqual([
      bookIdOf('std'),
      [
        'code',
        'function',
      ],
      values.concepts,
      new Set([
        'function',
      ]),
    ]);
  });
});

describe('BookWords.createSeesConcept', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly isSeen: boolean;
  }>([
    {
      concept: 'code',
      condition: 'when the book places it where the sight sees',
      isSeen: true,
    },
    {
      concept: 'ghost',
      condition: 'when the book places it nowhere',
      isSeen: false,
    },
  ])('should see a concept: $isSeen $condition', ({ concept, isSeen }) => {
    // Arrange
    const sees = BookWords.createSeesConcept(
      words,
      (placed) => placed.home === ChapterId.of('core'),
    );

    // Act
    const seen = sees(concept);

    // Assert
    expect(seen).toBe(isSeen);
  });

  it('should not see a placed concept the sight does not see', () => {
    // Arrange
    const sees = BookWords.createSeesConcept(words, () => false);

    // Act
    const seen = sees('code');

    // Assert
    expect(seen).toBe(false);
  });
});
