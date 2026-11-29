import { describe, expect, it } from 'bun:test';

import {
  chapterOf,
  declarationOf,
  markersOf,
  readStdWith,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { RecordOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import { contentsOf, recordsOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { Level } from '../../../rule/value-objects';
import { bookIdOf, requirementOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { DeclarationRecord } from '../../value-objects';
import { Declaration } from '../../value-objects';
import {
  listIdleOverrideFindings,
  listNamesFindings,
  listOverrideFindings,
  listUnmetFindings,
} from '../declaration-laws.service';
import { readDeclaredBooks } from '../declared-books.service';

const library = [
  readStdWith({
    'implementations/@django/chapter.yaml': chapterOf({}, [
      'python',
    ]),
    'implementations/@django/markers.yaml': markersOf(),
    'implementations/@django/vocabulary.yaml': vocabularyOf({}),
  }),
];

describe('listUnmetFindings', () => {
  it('should find a declared chapter whose required chapter the declaration leaves out, an unknown chapter skipped', () => {
    // Arrange
    const record = declarationOf({
      books: [
        requirementOf('std/_code'),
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
    const record = declarationOf({
      books: [
        requirementOf('std/_code'),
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
    const record = declarationOf({
      books: [
        requirementOf('std/_code'),
        requirementOf('std/_style'),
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
    const contents = contentsOf({
      records: recordsOf(...records),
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
      off: [
        {
          book: bookIdOf(book),
          rule: 'std/r',
        },
      ],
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
  ])('should find an override that lowers nothing $condition', ({ found, override }) => {
    // Arrange
    const record = declarationOf({
      books: [
        requirementOf('std/_code'),
        requirementOf('std/_style'),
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
  ])('should find a name of the declaration that names nothing $condition', ({ found, record }) => {
    // Arrange
    const declared = declarationOf({
      books: [
        requirementOf('std/_code'),
      ],
      ...record,
    });
    const { contents } = readDeclaredBooks(declared, library);

    // Act
    const findings = listNamesFindings(declared, contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
