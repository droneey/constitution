import { describe, expect, it } from 'bun:test';

import { qualifiedIdOf } from '../../../record/value-objects/__tests__/record-id.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf, requirementOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkIsOverrideLevel, Declaration } from '../declaration.value-object';
import { DeclarationRecord } from '../declaration-record.value-object';

const declared: DeclarationRecord = {
  books: [
    requirementOf('std/_code'),
    requirementOf('corp'),
  ],
  chapters: [
    'python',
    '',
  ],
  data: [],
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
        book: bookIdOf('std'),
        level: 'should',
        rule: qualifiedIdOf('std/keep-short'),
      },
      {
        book: bookIdOf('std'),
        level: 'off',
        rule: qualifiedIdOf('std/keep-named'),
      },
      {
        book: bookIdOf('std'),
        level: 'must',
        rule: qualifiedIdOf('std/keep-typed'),
      },
    ]);
  });
});

describe('Declaration.create', () => {
  it('should keep the books, and read the chapters and the rules it lowers and turns off', () => {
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
    ]).toStrictEqual([
      [
        {
          book: bookIdOf('std'),
          slice: '_code',
        },
        {
          book: bookIdOf('corp'),
          slice: undefined,
        },
      ],
      new Set([
        ChapterId.of('python'),
      ]),
      [
        [
          bookIdOf('std'),
          qualifiedIdOf('std/keep-short'),
        ],
      ],
      [
        [
          bookIdOf('std'),
          qualifiedIdOf('std/keep-named'),
        ],
      ],
    ]);
  });
});
