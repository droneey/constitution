import { describe, expect, it } from 'bun:test';

import {
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { buildPlaced } from '../../../contents/value-objects/__tests__/contents.fixtures';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { BookWords } from '../book-words.value-object';
import { WordIndex } from '../word-index.value-object';
import { readBookWords } from './vocabulary.fixtures';

const noChapter = buildYamlFile('{ requires: [], sets: {} }');

const noMarkers = buildYamlFile('[]');

const read = buildReadBook('std', {
  'book.yaml': buildYamlFile('{ id: std, requires: [] }'),
  'core/chapter.yaml': noChapter,
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': buildVocabulary({
    concepts: readYaml(`
      - { id: code, preferred: code }
      - { id: function, preferred: function, kind-of: code, with: [python, unknown] }
    `),
  }),
  'languages/@python/chapter.yaml': noChapter,
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': buildVocabulary({}),
});

describe('BookWords.create', () => {
  it("should place each concept in its book, with only the chapters the shelf holds among its with's", () => {
    // Act
    const created = BookWords.create(read, BookValues.create(read));

    // Assert
    expect([
      ...created.placed,
    ]).toStrictEqual([
      [
        'code',
        buildPlaced({
          home: 'core',
        }),
      ],
      [
        'function',
        buildPlaced({
          home: 'core',
          with: [
            'python',
          ],
        }),
      ],
    ]);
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
  it.each([
    {
      concept: 'code',
      condition: 'the book places it where the sight sees',
      isSeen: true,
      seen: 'core',
    },
    {
      concept: 'ghost',
      condition: 'the book places it nowhere',
      isSeen: false,
      seen: 'core',
    },
    {
      concept: 'code',
      condition: 'the book places it where the sight does not see',
      isSeen: false,
      seen: 'python',
    },
  ])('should see a concept: $isSeen when $condition', ({ concept, isSeen, seen }) => {
    // Arrange
    const sees = BookWords.createSeesConcept(
      readBookWords('[{ id: code }]'),
      (placed) => placed.home === ChapterId.create(seen),
    );

    // Act
    const answer = sees(concept);

    // Assert
    expect(answer).toBe(isSeen);
  });
});
