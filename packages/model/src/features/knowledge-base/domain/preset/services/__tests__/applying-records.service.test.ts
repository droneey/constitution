import { describe, expect, it } from 'bun:test';

import {
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { listApplyingUnit, listShelfBooks } from '../applying-records.service';
import { buildRule, libFiles } from './preset-laws.fixtures';
import {
  BASE_FILE,
  buildFolder,
  buildRecord,
  buildUnit,
  CORE_BASE_FILE,
  ENTRY_FILE,
  readLibrary,
} from './unit-files.fixtures';

const books = listShelfBooks(readLibrary());

const OTHER_BASE_FILE = 'core/presets/zz.yaml';

const OTHER_ENTRY_FILE = 'core/_code/presets/zz.yaml';

const otherLibrary = [
  buildReadBook('aa', {
    ...libFiles,
    'book.yaml': buildYamlFile('{ id: aa, requires: [] }'),
    'core/_code/rules/r-z.md': buildRule({
      about: undefined,
      statement: 'Keep it.',
    }),
    [OTHER_BASE_FILE]: buildYamlFile('"*": [{ aa.json: {}, with: [] }]'),
    [OTHER_ENTRY_FILE]: buildYamlFile('r-z: [{ aa.json: {}, with: [] }]'),
  }),
  ...readLibrary(),
];

const ruffUnit = buildUnit('', [
  'ruff',
]);

const ruffRecord = buildRecord([
  'ruff',
]);

describe('listShelfBooks', () => {
  it('should read each book of the library that has an id with its required books', () => {
    // Act
    const shelved = listShelfBooks([
      ...readLibrary(),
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
      const unit = listApplyingUnit(buildUnit('', chapters), books);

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
      // Act
      const unit = listApplyingUnit(
        {
          ...ruffUnit,
          record: {
            ...ruffRecord,
            overrides: [
              ...ruffRecord.overrides,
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
    // Act
    const unit = listApplyingUnit(
      {
        ...ruffUnit,
        library: otherLibrary,
        record: {
          ...ruffRecord,
          books: [
            ...ruffRecord.books,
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
        library: [],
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
