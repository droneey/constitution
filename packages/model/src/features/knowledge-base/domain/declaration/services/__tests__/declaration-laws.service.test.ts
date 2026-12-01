import { describe, expect, it } from 'bun:test';

import {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { RecordOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { Level } from '../../../rule/value-objects';
import {
  buildBookId,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { DeclarationRecord } from '../../value-objects';
import { Declaration } from '../../value-objects';
import {
  listIdleOverrideFindings,
  listNamesFindings,
  listOffChapterFindings,
  listOverrideFindings,
  listUnmetFindings,
} from '../declaration-laws.service';
import { readDeclaredBooks } from '../declared-books.service';

const library = [
  readStdWith({
    'implementations/@django/chapter.yaml': buildChapter({}, [
      'python',
    ]),
    'implementations/@django/markers.yaml': buildMarkers(),
    'implementations/@django/vocabulary.yaml': buildVocabulary({}),
  }),
];

describe('listUnmetFindings', () => {
  it('should find a declared chapter whose required chapter the declaration leaves out, an unknown chapter skipped', () => {
    // Arrange
    const record = buildDeclaration({
      books: [
        buildRequirement('std:code'),
      ],
      chapters: [
        'django',
        'ghost',
      ],
    });
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listUnmetFindings(contents.shelf, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.RequiresUnmet,
        detail: [
          'django',
          'python',
        ],
        family: LawFamily.Dependencies,
        subject: 'd',
      },
    ]);
  });

  it('should find nothing when the declaration holds every chapter its chapters require', () => {
    // Arrange
    const record = buildDeclaration({
      books: [
        buildRequirement('std:code'),
      ],
      chapters: [
        'django',
        'python',
      ],
    });
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listUnmetFindings(contents.shelf, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listIdleOverrideFindings', () => {
  it('should note an override of a rule the declaration would not bind anyway, and none of a bound or unknown rule', () => {
    // Arrange
    const record = buildDeclaration({
      books: [
        buildRequirement('std:code'),
        buildRequirement('std:style'),
      ],
      overrides: [
        {
          level: 'off',
          reason: 'nothing here retries',
          rule: 'std/keep-retrying',
        },
        {
          level: 'off',
          reason: 'a legacy module',
          rule: 'std/keep-short',
        },
        {
          level: 'should',
          reason: 'a legacy module',
          rule: 'std/keep-named',
        },
        {
          level: 'should',
          reason: 'no such rule',
          rule: 'std/keep-ghost',
        },
      ],
    });
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listIdleOverrideFindings(contents, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.OverrideBindsNothing,
        detail: [
          'std/keep-retrying',
        ],
        family: LawFamily.Names,
        subject: 'd',
      },
      {
        code: FindingCode.OverrideBindsNothing,
        detail: [
          'std/keep-named',
        ],
        family: LawFamily.Names,
        subject: 'd',
      },
    ]);
  });
});

describe('listIdleOverrideFindings of hand-made contents', () => {
  it.each<{
    readonly book: string;
    readonly condition: string;
    readonly records: readonly RecordOf[];
  }>([
    {
      book: 'std',
      condition: 'the rule has no record',
      records: [],
    },
    {
      book: 'std',
      condition: 'the rule lies in another book than the override names',
      records: [
        {
          book: 'acme',
          home: 'core',
          id: 'std/r',
          slice: '_code',
        },
      ],
    },
  ])('should note no override when $condition', ({ book, records }) => {
    // Arrange
    const contents = buildContents({
      records: buildRecords(...records),
      rules: new Map([
        [
          'std/r',
          {
            about: undefined,
            factType: undefined,
            level: Level.Must,
            parameters: new Set(),
            role: undefined,
            rolePosition: undefined,
            tightens: new Set(),
          },
        ],
      ]),
    });

    // Act
    const findings = listIdleOverrideFindings(contents, 'd', {
      books: [],
      chapters: new Set(),
      lowered: [],
      loweredChapters: [],
      off: [
        {
          book: buildBookId(book),
          rule: 'std/r',
        },
      ],
      offChapters: [],
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listOverrideFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly override: DeclarationRecord['overrides'][number];
  }>([
    {
      condition: 'when it turns a rule off',
      found: [],
      override: {
        level: 'off',
        reason: 'a legacy module',
        rule: 'std/keep-short',
      },
    },
    {
      condition: 'when it lowers a MUST rule to SHOULD',
      found: [],
      override: {
        level: 'should',
        reason: 'a legacy module',
        rule: 'std/keep-short',
      },
    },
    {
      condition: 'when it turns a SHOULD rule off',
      found: [],
      override: {
        level: 'off',
        reason: 'a legacy module',
        rule: 'std/keep-named',
      },
    },
    {
      condition: 'when it lowers a rule no book holds to SHOULD',
      found: [],
      override: {
        level: 'should',
        reason: 'no such rule',
        rule: 'std/keep-ghost',
      },
    },
    {
      condition: 'when it names its rule without the book',
      found: [
        {
          code: FindingCode.BadValue,
          detail: [
            FindingReason.OverrideNotQualified,
            'overrides',
            'keep-short',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        level: 'off',
        reason: 'a legacy module',
        rule: 'keep-short',
      },
    },
    {
      condition: 'when it lowers a SHOULD rule to SHOULD',
      found: [
        {
          code: FindingCode.OverrideNotLower,
          detail: [
            'std/keep-named',
            'should',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        level: 'should',
        reason: 'a legacy module',
        rule: 'std/keep-named',
      },
    },
    {
      condition: 'when its level is no override level',
      found: [
        {
          code: FindingCode.OverrideNotLower,
          detail: [
            'std/keep-short',
            'may',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        level: 'may',
        reason: 'a legacy module',
        rule: 'std/keep-short',
      },
    },
    {
      condition: 'when it gives no level',
      found: [
        {
          code: FindingCode.OverrideNotLower,
          detail: [
            'std/keep-short',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        level: undefined,
        reason: 'a legacy module',
        rule: 'std/keep-short',
      },
    },
    {
      condition: 'when it lowers a chapter to SHOULD',
      found: [],
      override: {
        chapter: 'std/python',
        level: 'should',
        reason: 'a legacy module',
      },
    },
    {
      condition: 'when it names its chapter without the book',
      found: [
        {
          code: FindingCode.BadValue,
          detail: [
            FindingReason.OverrideNotQualified,
            'overrides',
            'python',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        chapter: 'python',
        level: 'off',
        reason: 'its own book',
      },
    },
    {
      condition: 'when the level of a chapter is no override level',
      found: [
        {
          code: FindingCode.OverrideNotLower,
          detail: [
            'std/python',
            'may',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        chapter: 'std/python',
        level: 'may',
        reason: 'a legacy module',
      },
    },
    {
      condition: 'when it gives a chapter no level',
      found: [
        {
          code: FindingCode.OverrideNotLower,
          detail: [
            'std/python',
          ],
          family: LawFamily.Records,
          subject: 'd',
        },
      ],
      override: {
        chapter: 'std/python',
        level: undefined,
        reason: 'a legacy module',
      },
    },
  ])('should find an override that lowers nothing $condition', ({ found, override }) => {
    // Arrange
    const record = buildDeclaration({
      books: [
        buildRequirement('std:code'),
        buildRequirement('std:style'),
      ],
      overrides: [
        override,
      ],
    });
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listOverrideFindings(record, contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listNamesFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly record: Partial<DeclarationRecord>;
  }>([
    {
      condition: 'when its chapters and overrides name records of its books',
      found: [],
      record: {
        chapters: [
          'python',
        ],
        overrides: [
          {
            level: 'off',
            reason: 'a legacy module',
            rule: 'std/keep-short',
          },
        ],
      },
    },
    {
      condition: 'when it lists a chapter no book holds',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'declaration',
            'chapters',
            'ghost',
          ],
          family: LawFamily.Names,
          subject: 'd',
        },
      ],
      record: {
        chapters: [
          'ghost',
        ],
      },
    },
    {
      condition: 'when it overrides a rule no book holds',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'declaration',
            'overrides',
            'std/keep-ghost',
          ],
          family: LawFamily.Names,
          subject: 'd',
        },
      ],
      record: {
        overrides: [
          {
            level: 'off',
            reason: 'no such rule',
            rule: 'std/keep-ghost',
          },
        ],
      },
    },
    {
      condition: 'when it overrides a chapter its book holds',
      found: [],
      record: {
        overrides: [
          {
            chapter: 'std/python',
            level: 'off',
            reason: 'its own book',
          },
        ],
      },
    },
    {
      condition: 'when it overrides a chapter its book does not hold, or a book it does not list',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'declaration',
            'overrides',
            'std/ghost',
          ],
          family: LawFamily.Names,
          subject: 'd',
        },
        {
          code: FindingCode.NamesNothing,
          detail: [
            'declaration',
            'overrides',
            'corp/python',
          ],
          family: LawFamily.Names,
          subject: 'd',
        },
      ],
      record: {
        overrides: [
          {
            chapter: 'std/ghost',
            level: 'off',
            reason: 'no such chapter',
          },
          {
            chapter: 'corp/python',
            level: 'off',
            reason: 'no such book',
          },
        ],
      },
    },
  ])('should find a name of the declaration that names nothing $condition', ({ found, record }) => {
    // Arrange
    const declared = buildDeclaration({
      books: [
        buildRequirement('std:code'),
      ],
      ...record,
    });
    const { contents, read } = readDeclaredBooks(declared, library);

    // Act
    const findings = listNamesFindings(declared, contents, read.context.settings);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listOffChapterFindings', () => {
  it('should find an override of a rule in a chapter of its book the declaration turns off, and none of another rule', () => {
    // Arrange
    const record = buildDeclaration({
      books: [
        buildRequirement('std:code'),
        buildRequirement('std:style'),
      ],
      chapters: [
        'python',
      ],
      overrides: [
        {
          chapter: 'std/python',
          level: 'off',
          reason: 'its own book',
        },
        {
          level: 'off',
          reason: 'nothing here retries',
          rule: 'std/keep-retrying',
        },
        {
          level: 'should',
          reason: 'a legacy module',
          rule: 'std/keep-named',
        },
        {
          level: 'should',
          reason: 'a legacy module',
          rule: 'std/keep-short',
        },
        {
          level: 'off',
          reason: 'no such rule',
          rule: 'std/keep-ghost',
        },
      ],
    });
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listOffChapterFindings(contents, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.OverrideInOffChapter,
        detail: [
          'std/keep-retrying',
        ],
        family: LawFamily.Records,
        subject: 'd',
      },
      {
        code: FindingCode.OverrideInOffChapter,
        detail: [
          'std/keep-named',
        ],
        family: LawFamily.Records,
        subject: 'd',
      },
    ]);
  });

  it('should find no override of a rule that lies in another book than the override names', () => {
    // Arrange
    const contents = buildContents({
      records: buildRecords({
        book: 'acme',
        home: 'python',
        id: 'std/r',
        slice: '_code',
      }),
    });

    // Act
    const findings = listOffChapterFindings(contents, 'd', {
      books: [],
      chapters: new Set(),
      lowered: [],
      loweredChapters: [],
      off: [
        {
          book: buildBookId('std'),
          rule: 'std/r',
        },
      ],
      offChapters: [
        {
          book: buildBookId('acme'),
          chapter: 'python',
        },
        {
          book: buildBookId('std'),
          chapter: 'python',
        },
      ],
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
