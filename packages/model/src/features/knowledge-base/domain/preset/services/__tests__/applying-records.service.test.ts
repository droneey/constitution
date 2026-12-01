import { describe, expect, it } from 'bun:test';

import {
  buildChapterFile,
  buildMap,
  buildReadBook,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { listApplyingUnit, listShelfBooks } from '../applying-records.service';
import { buildRule, emptyVocabularyFile, noMarkers } from './preset-laws.fixtures';
import {
  BASE_FILE,
  buildFolder,
  buildRecord,
  CORE_BASE_FILE,
  ENTRY_FILE,
  library,
} from './unit-files.fixtures';

const books = listShelfBooks(library);

const OTHER_BASE_FILE = 'core/presets/zz.yaml';

const OTHER_ENTRY_FILE = 'core/_code/presets/zz.yaml';

const otherLibrary = [
  buildReadBook('aa', {
    'book.yaml': {
      yaml: buildMap({
        id: 'aa',
        requires: [],
      }),
    },
    'core/_code/markers.yaml': noMarkers,
    'core/_code/rules/r-z.md': buildRule({
      about: undefined,
      statement: 'Keep it.',
      with: [],
    }),
    'core/_code/vocabulary.yaml': emptyVocabularyFile,
    'core/chapter.yaml': buildChapterFile({
      requires: [],
    }),
    'core/markers.yaml': noMarkers,
    'core/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    [OTHER_BASE_FILE]: {
      yaml: buildMap({
        '*': [
          buildMap({
            'aa.json': buildMap({}),
            with: [],
          }),
        ],
      }),
    },
    [OTHER_ENTRY_FILE]: {
      yaml: buildMap({
        'r-z': [
          buildMap({
            'aa.json': buildMap({}),
            with: [],
          }),
        ],
      }),
    },
  }),
  ...library,
];

describe('listShelfBooks', () => {
  it('should read each book of the library that has an id with its required books', () => {
    // Act
    const shelved = listShelfBooks([
      ...library,
      buildReadBook('nameless', {}),
    ]);

    // Assert
    expect(shelved.map(({ id }) => id)).toStrictEqual([
      buildBookId('std'),
    ]);
  });
});

describe('listApplyingUnit', () => {
  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly files: readonly string[];
  }>([
    {
      chapters: [
        'ruff',
      ],
      condition: "when the base's seam chapter is not declared and a rule is off",
      files: [
        CORE_BASE_FILE,
        `${BASE_FILE}#1`,
        `${ENTRY_FILE}#1`,
        `${ENTRY_FILE}#2`,
      ],
    },
    {
      chapters: [
        'ruff',
        'toml',
      ],
      condition: "when the base's seam chapter is declared",
      files: [
        CORE_BASE_FILE,
        `${BASE_FILE}#1`,
        `${BASE_FILE}#2`,
        `${ENTRY_FILE}#1`,
        `${ENTRY_FILE}#2`,
        `${ENTRY_FILE}#3`,
      ],
    },
    {
      chapters: [],
      condition: "when the tool's chapter is not declared",
      files: [
        CORE_BASE_FILE,
      ],
    },
  ])(
    'should list the bases, then the entries, that apply in a unit $condition',
    ({ chapters, files }) => {
      // Act
      const unit = listApplyingUnit(
        {
          folder: buildFolder(''),
          library,
          record: buildRecord(chapters),
        },
        books,
      );

      // Assert
      expect(unit.writers.map(({ record }) => record.file)).toStrictEqual([
        ...files,
      ]);
    },
  );

  it.each<{
    readonly book: string;
    readonly files: readonly string[];
  }>([
    {
      book: 'std',
      files: [
        CORE_BASE_FILE,
      ],
    },
    {
      book: 'aa',
      files: [
        CORE_BASE_FILE,
        `${BASE_FILE}#1`,
        `${ENTRY_FILE}#1`,
        `${ENTRY_FILE}#2`,
      ],
    },
  ])(
    "should list std's base and entries of ruff only while std's own ruff is on, when $book's ruff is turned off",
    ({ book, files }) => {
      // Arrange
      const declared = buildRecord([
        'ruff',
      ]);

      // Act
      const unit = listApplyingUnit(
        {
          folder: buildFolder(''),
          library,
          record: {
            ...declared,
            overrides: [
              ...declared.overrides,
              {
                chapter: `${book}/ruff`,
                level: 'off',
                reason: 'the project configures ruff itself',
              },
            ],
          },
        },
        books,
      );

      // Assert
      expect(unit.writers.map(({ record }) => record.file)).toStrictEqual([
        ...files,
      ]);
    },
  );

  it('should list the bases of every book, by chapter, then by book, before the entries of every book', () => {
    // Arrange
    const declared = buildRecord([
      'ruff',
    ]);

    // Act
    const unit = listApplyingUnit(
      {
        folder: buildFolder(''),
        library: otherLibrary,
        record: {
          ...declared,
          books: [
            ...declared.books,
            {
              book: buildBookId('aa'),
              slice: '_code',
            },
          ],
        },
      },
      listShelfBooks(otherLibrary),
    );

    // Assert
    expect(unit.writers.map(({ record }) => record.file)).toStrictEqual([
      OTHER_BASE_FILE,
      CORE_BASE_FILE,
      `${BASE_FILE}#1`,
      OTHER_ENTRY_FILE,
      `${ENTRY_FILE}#1`,
      `${ENTRY_FILE}#2`,
    ]);
  });

  it('should apply nothing in a unit whose declaration cannot be read', () => {
    // Act
    const unit = listApplyingUnit(
      {
        folder: buildFolder('gone'),
        library,
        record: undefined,
      },
      books,
    );

    // Assert
    expect(unit).toStrictEqual({
      folder: buildFolder('gone'),
      reading: undefined,
      records: new Set(),
      writers: [],
    });
  });
});
