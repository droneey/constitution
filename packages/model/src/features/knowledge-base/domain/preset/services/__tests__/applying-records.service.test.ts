import { describe, expect, it } from 'bun:test';

import {
  chapterFileOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { listApplyingUnit, listShelfBooks } from '../applying-records.service';
import { emptyVocabularyFile, noMarkers, ruleOf } from './preset-laws.fixtures';
import {
  BASE_FILE,
  CORE_BASE_FILE,
  ENTRY_FILE,
  folderOf,
  library,
  recordOf,
} from './unit-files.fixtures';

const books = listShelfBooks(library);

const OTHER_BASE_FILE = 'core/presets/zz.yaml';

const OTHER_ENTRY_FILE = 'core/_code/presets/zz.yaml';

// Why: a book listed before std whose base lies in std's core chapter too, under a name that sorts after std's.
const otherLibrary = [
  readBookOf('aa', {
    'book.yaml': {
      yaml: mapOf({
        id: 'aa',
        requires: [],
      }),
    },
    'core/_code/markers.yaml': noMarkers,
    'core/_code/rules/r-z.md': ruleOf({
      about: undefined,
      statement: 'Keep it.',
      with: [],
    }),
    'core/_code/vocabulary.yaml': emptyVocabularyFile,
    'core/chapter.yaml': chapterFileOf({
      requires: [],
    }),
    'core/markers.yaml': noMarkers,
    'core/vocabulary.yaml': {
      yaml: emptyVocabulary,
    },
    [OTHER_BASE_FILE]: {
      yaml: mapOf({
        '*': [
          mapOf({
            'aa.json': mapOf({}),
            with: [],
          }),
        ],
      }),
    },
    [OTHER_ENTRY_FILE]: {
      yaml: mapOf({
        'r-z': [
          mapOf({
            'aa.json': mapOf({}),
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
      readBookOf('nameless', {}),
    ]);

    // Assert
    expect(shelved.map(({ id }) => id)).toStrictEqual([
      bookIdOf('std'),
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
          folder: folderOf(''),
          record: recordOf(chapters),
        },
        books,
        library,
      );

      // Assert
      expect(unit.writers.map(({ record }) => record.file)).toStrictEqual([
        ...files,
      ]);
    },
  );

  it('should list the bases of every book, by chapter, then by book, before the entries of every book', () => {
    // Arrange
    const declared = recordOf([
      'ruff',
    ]);

    // Act
    const unit = listApplyingUnit(
      {
        folder: folderOf(''),
        record: {
          ...declared,
          books: [
            ...declared.books,
            {
              book: bookIdOf('aa'),
              slice: '_code',
            },
          ],
        },
      },
      listShelfBooks(otherLibrary),
      otherLibrary,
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
        folder: folderOf('gone'),
        record: undefined,
      },
      books,
      library,
    );

    // Assert
    expect(unit).toStrictEqual({
      folder: folderOf('gone'),
      reading: undefined,
      records: new Set(),
      writers: [],
    });
  });
});
