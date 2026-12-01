import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildMap,
  buildReadBook,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import type { Placed } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookWords } from '../book-words.value-object';
import { WordIndex } from '../word-index.value-object';
import { buildBookWords, buildConceptRecord } from './vocabulary.fixtures';

const chapterFile = {
  yaml: buildMap({
    requires: [],
    sets: buildMap({}),
  }),
};

const vocabularyFile = {
  yaml: emptyVocabulary,
};

const read = buildReadBook('std', {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  'core/chapter.yaml': chapterFile,
  'core/markers.yaml': {
    yaml: [],
  },
  'core/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'code',
          definition: '**Code** is written for a machine.',
        }),
        buildConcept({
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

const words = buildBookWords([
  buildConceptRecord({
    id: 'artefact',
    preferred: 'artefact',
  }),
  buildConceptRecord({
    id: 'code',
    kindOf: 'artefact',
    preferred: 'code',
  }),
  buildConceptRecord({
    id: 'function',
    kindOf: 'code',
    preferred: 'function',
  }),
  buildConceptRecord({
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
            book: buildBookId('std'),
            home: ChapterId.create('core'),
            ruleConditions: new Set(),
            slice: undefined,
            with: new Set(),
          },
        ],
        [
          'function',
          {
            book: buildBookId('std'),
            home: ChapterId.create('core'),
            ruleConditions: new Set(),
            slice: undefined,
            with: new Set([
              ChapterId.create('python'),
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
      buildBookId('std'),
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
      (placed) => placed.home === ChapterId.create('core'),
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
