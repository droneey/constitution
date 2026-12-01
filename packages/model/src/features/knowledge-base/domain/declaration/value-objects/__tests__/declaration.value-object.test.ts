import { describe, expect, it } from 'bun:test';

import { buildQualifiedId } from '../../../record/value-objects/__tests__/record-id.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkIsOverrideLevel, Declaration } from '../declaration.value-object';
import { DeclarationRecord, getOverrideName } from '../declaration-record.value-object';

const declared: DeclarationRecord = {
  books: [
    buildRequirement('std:code'),
    buildRequirement('corp'),
  ],
  chapters: [
    'python',
    '',
  ],
  exclude: [],
  name: 'd-ok',
  overrides: [
    {
      level: 'should',
      reason: 'a legacy module',
      rule: 'std/keep-short',
    },
    {
      level: 'off',
      reason: 'the project ships no such file',
      rule: 'std/keep-named',
    },
    {
      level: 'must',
      reason: 'a stricter level',
      rule: 'std/keep-typed',
    },
    {
      level: 'should',
      reason: 'a bare id',
      rule: 'keep-short',
    },
    {
      level: 'should',
      reason: 'no book',
      rule: '/keep-short',
    },
    {
      chapter: 'std/python',
      level: 'off',
      reason: 'the project checks Python with its own book',
    },
    {
      chapter: 'std/core',
      level: 'should',
      reason: 'a legacy code base',
    },
    {
      chapter: 'acme/web',
      level: 'must',
      reason: 'a stricter level',
    },
    {
      chapter: 'python',
      level: 'off',
      reason: 'a bare chapter',
    },
  ],
};

describe('checkIsOverrideLevel', () => {
  it.each<{
    readonly condition: string;
    readonly isLevel: boolean;
    readonly level: string;
  }>([
    {
      condition: 'it lowers a MUST',
      isLevel: true,
      level: 'should',
    },
    {
      condition: 'it turns a rule off',
      isLevel: true,
      level: 'off',
    },
    {
      condition: 'it is no lower than a MUST',
      isLevel: false,
      level: 'must',
    },
  ])(
    'should hold $level a level an override lowers to: $isLevel when $condition',
    ({ isLevel, level }) => {
      // Act
      const answer = checkIsOverrideLevel(level);

      // Assert
      expect(answer).toBe(isLevel);
    },
  );
});

describe('DeclarationRecord.readOverrides', () => {
  it('should read each override that names its book, a bare id or an empty book skipped', () => {
    // Act
    const overrides = DeclarationRecord.readOverrides(declared);

    // Assert
    expect(overrides).toStrictEqual([
      {
        book: buildBookId('std'),
        level: 'should',
        rule: buildQualifiedId('std/keep-short'),
      },
      {
        book: buildBookId('std'),
        level: 'off',
        rule: buildQualifiedId('std/keep-named'),
      },
      {
        book: buildBookId('std'),
        level: 'must',
        rule: buildQualifiedId('std/keep-typed'),
      },
    ]);
  });
});

describe('getOverrideName', () => {
  it.each<{
    readonly name: string;
    readonly override: DeclarationRecord['overrides'][number];
  }>([
    {
      name: 'std/keep-short',
      override: {
        level: 'off',
        reason: 'a legacy module',
        rule: 'std/keep-short',
      },
    },
    {
      name: 'std/python',
      override: {
        chapter: 'std/python',
        level: 'off',
        reason: 'its own book',
      },
    },
  ])('should give $name, the name the override writes', ({ name, override }) => {
    // Act
    const written = getOverrideName(override);

    // Assert
    expect(written).toBe(name);
  });
});

describe('DeclarationRecord.readChapterOverrides', () => {
  it('should read each chapter override that names its book, a bare chapter and every rule override skipped', () => {
    // Act
    const overrides = DeclarationRecord.readChapterOverrides(declared);

    // Assert
    expect(overrides).toStrictEqual([
      {
        book: buildBookId('std'),
        chapter: 'python',
        level: 'off',
        name: 'std/python',
      },
      {
        book: buildBookId('std'),
        chapter: 'core',
        level: 'should',
        name: 'std/core',
      },
      {
        book: buildBookId('acme'),
        chapter: 'web',
        level: 'must',
        name: 'acme/web',
      },
    ]);
  });
});

describe('Declaration.checkIsAmong', () => {
  it.each<{
    readonly book: string;
    readonly chapter: string;
    readonly isAmong: boolean;
  }>([
    {
      book: 'std',
      chapter: 'python',
      isAmong: true,
    },
    {
      book: 'acme',
      chapter: 'python',
      isAmong: false,
    },
    {
      book: 'std',
      chapter: 'web',
      isAmong: false,
    },
  ])(
    "should hold $book's chapter $chapter among the chapters named: $isAmong",
    ({ book, chapter, isAmong }) => {
      // Act
      const answer = Declaration.checkIsAmong(
        [
          {
            book: buildBookId('std'),
            chapter: 'python',
          },
          {
            book: buildBookId('acme'),
            chapter: 'web',
          },
        ],
        {
          book: buildBookId(book),
          chapter,
        },
      );

      // Assert
      expect(answer).toBe(isAmong);
    },
  );
});

describe('Declaration.create', () => {
  it("should keep the books, and read the chapters, and the rules and books' chapters it lowers and turns off", () => {
    // Act
    const declaration = Declaration.create(declared);

    // Assert
    expect([
      declaration.books,
      declaration.chapters,
      declaration.lowered.map((override) => [
        override.book,
        override.rule,
      ]),
      declaration.off.map((override) => [
        override.book,
        override.rule,
      ]),
      declaration.loweredChapters.map((override) => [
        override.book,
        override.chapter,
      ]),
      declaration.offChapters.map((override) => [
        override.book,
        override.chapter,
      ]),
    ]).toStrictEqual([
      [
        {
          book: buildBookId('std'),
          slice: '_code',
        },
        {
          book: buildBookId('corp'),
          slice: undefined,
        },
      ],
      new Set([
        ChapterId.create('python'),
      ]),
      [
        [
          buildBookId('std'),
          buildQualifiedId('std/keep-short'),
        ],
      ],
      [
        [
          buildBookId('std'),
          buildQualifiedId('std/keep-named'),
        ],
      ],
      [
        [
          buildBookId('std'),
          'core',
        ],
      ],
      [
        [
          buildBookId('std'),
          'python',
        ],
      ],
    ]);
  });
});
