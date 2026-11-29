import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable, YamlKind, YamlRefusal } from '../../../document/value-objects';
import {
  drawRecordOf,
  drawYamlValue,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { listOfCode } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Draw } from '../../../shared/utils/__tests__/draws.fixtures';
import { findCounterexamples, propertySeed } from '../../../shared/utils/__tests__/draws.fixtures';
import { requirementOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { readDeclaration } from '../declaration-reading.service';

const recordOf = (fields: Readonly<Record<string, YamlValue>>): ReadonlyMap<string, YamlValue> =>
  mapOf({
    books: [],
    chapters: [],
    data: [],
    overrides: [],
    ...fields,
  });

describe('readDeclaration', () => {
  it('should read every field of a declaration that keeps the record laws, with no finding', () => {
    // Act
    const read = readDeclaration('d-ok', {
      isRead: true,
      value: recordOf({
        books: [
          'std/_code',
          'corp',
        ],
        chapters: [
          'python',
        ],
        data: [
          'vendor/**',
          '!vendor/ours/**',
        ],
        overrides: [
          mapOf({
            level: 'should',
            reason: 'a legacy module',
            rule: 'std/keep-short',
          }),
          mapOf({
            level: 'off',
            reason: 'the project ships no such file',
            rule: 'std/keep-named',
          }),
        ],
      }),
    });

    // Assert
    expect(read).toStrictEqual({
      findings: [],
      record: {
        books: [
          requirementOf('std/_code'),
          requirementOf('corp'),
        ],
        chapters: [
          'python',
        ],
        data: [
          'vendor/**',
          '!vendor/ours/**',
        ],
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
        ],
      },
    });
  });

  it.each<{
    readonly condition: string;
    readonly level: YamlValue;
  }>([
    {
      condition: 'writes none',
      level: undefined,
    },
    {
      condition: 'writes a map',
      level: mapOf({
        should: true,
      }),
    },
    {
      condition: 'writes a list',
      level: [
        'should',
      ],
    },
  ])("should read an override's level as none when it $condition", ({ level }) => {
    // Act
    const read = readDeclaration('d-level', {
      isRead: true,
      value: recordOf({
        overrides: [
          mapOf({
            level,
            reason: 'a legacy module',
            rule: 'std/keep-short',
          }),
        ],
      }),
    });

    // Assert
    expect(read).toStrictEqual({
      findings: [],
      record: {
        books: [],
        chapters: [],
        data: [],
        name: 'd-level',
        overrides: [
          {
            level: undefined,
            reason: 'a legacy module',
            rule: 'std/keep-short',
          },
        ],
      },
    });
  });

  it('should find a declaration it cannot read unreadable, with no record', () => {
    // Act
    const read = readDeclaration('d-bad', {
      cause: YamlRefusal.Unparsable,
      isRead: false,
    });

    // Assert
    expect(read).toStrictEqual({
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.Unparsable,
          ],
          family: LawFamily.Records,
          subject: 'd-bad',
        },
      ],
      record: undefined,
    });
  });

  it('should find a declaration that is no map not a record, with no record', () => {
    // Act
    const read = readDeclaration('d-list', {
      isRead: true,
      value: [],
    });

    // Assert
    expect(read).toStrictEqual({
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.List,
          ],
          family: LawFamily.Records,
          subject: 'd-list',
        },
      ],
      record: undefined,
    });
  });

  it.each<{
    readonly condition: string;
    readonly detail: readonly string[];
    readonly glob: YamlValue;
  }>([
    {
      condition: 'it is no text',
      detail: [
        FindingReason.GlobExpected,
        'data[1]',
      ],
      glob: 3,
    },
    {
      condition: 'it is only negations',
      detail: [
        FindingReason.GlobExpected,
        'data[1]',
      ],
      glob: '!!',
    },
    {
      condition: 'it writes alternatives in braces',
      detail: [
        FindingReason.BraceInGlob,
        'data[1]',
      ],
      glob: '**/{a,b}',
    },
    {
      condition: 'it names a marker',
      detail: [
        FindingReason.ReferenceInData,
        'data[1]',
      ],
      glob: `${writeVariable('marker.vendor')}/**`,
    },
  ])('should find a data glob a bad value when $condition', ({ detail, glob }) => {
    // Act
    const read = readDeclaration('d-data', {
      isRead: true,
      value: recordOf({
        data: [
          glob,
        ],
      }),
    });

    // Assert
    expect(read.findings).toStrictEqual([
      {
        code: FindingCode.BadValue,
        detail,
        family: LawFamily.Records,
        subject: 'd-data',
      },
    ]);
  });

  it('should find a book that is neither a book nor its slice of the wrong type', () => {
    // Act
    const read = readDeclaration('d-books', {
      isRead: true,
      value: recordOf({
        books: [
          'std',
          mapOf({
            std: [
              '_code',
            ],
          }),
          'std: [_code]',
        ],
      }),
    });

    // Assert
    expect(read.findings).toStrictEqual([
      {
        code: FindingCode.WrongType,
        detail: [
          FindingReason.BookPartExpected,
          'books[2]',
        ],
        family: LawFamily.Records,
        subject: 'd-books',
      },
      {
        code: FindingCode.WrongType,
        detail: [
          FindingReason.BookPartExpected,
          'books[3]',
        ],
        family: LawFamily.Records,
        subject: 'd-books',
      },
    ]);
  });

  it('should keep a book of the wrong type out of the record', () => {
    // Act
    const read = readDeclaration('d-books', {
      isRead: true,
      value: recordOf({
        books: [
          'std',
          mapOf({
            std: [
              '_code',
            ],
          }),
          'std: [_code]',
        ],
      }),
    });

    // Assert
    expect(read.record).toStrictEqual({
      books: [
        requirementOf('std'),
      ],
      chapters: [],
      data: [],
      name: 'd-books',
      overrides: [],
    });
  });

  it('should find an override that is no rule, level and reason of the wrong type', () => {
    // Act
    const read = readDeclaration('d-low', {
      isRead: true,
      value: recordOf({
        overrides: [
          'std/keep-short',
          mapOf({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          mapOf({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          mapOf({
            level: 'off',
            rule: 'std/keep-typed',
          }),
        ],
      }),
    });

    // Assert
    expect(listOfCode(read.findings, FindingCode.WrongType)).toStrictEqual([
      {
        code: FindingCode.WrongType,
        detail: [
          FindingReason.OverrideExpected,
          'overrides[1]',
        ],
        family: LawFamily.Records,
        subject: 'd-low',
      },
      {
        code: FindingCode.WrongType,
        detail: [
          FindingReason.OverrideExpected,
          'overrides[2]',
        ],
        family: LawFamily.Records,
        subject: 'd-low',
      },
    ]);
  });

  it('should find an override with no reason or a blank one', () => {
    // Act
    const read = readDeclaration('d-low', {
      isRead: true,
      value: recordOf({
        overrides: [
          'std/keep-short',
          mapOf({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          mapOf({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          mapOf({
            level: 'off',
            rule: 'std/keep-typed',
          }),
        ],
      }),
    });

    // Assert
    expect(listOfCode(read.findings, FindingCode.OverrideWithoutReason)).toStrictEqual([
      {
        code: FindingCode.OverrideWithoutReason,
        detail: [
          'std/keep-named',
        ],
        family: LawFamily.Records,
        subject: 'd-low',
      },
      {
        code: FindingCode.OverrideWithoutReason,
        detail: [
          'std/keep-typed',
        ],
        family: LawFamily.Records,
        subject: 'd-low',
      },
    ]);
  });

  it('should find an override that names no rule of the wrong type and keep it out of the record', () => {
    // Act
    const read = readDeclaration('d-low', {
      isRead: true,
      value: recordOf({
        overrides: [
          mapOf({
            level: 'off',
            reason: 'no rule named',
          }),
        ],
      }),
    });

    // Assert
    expect([
      listOfCode(read.findings, FindingCode.WrongType),
      read.record?.overrides,
    ]).toStrictEqual([
      [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.OverrideExpected,
            'overrides[1]',
          ],
          family: LawFamily.Records,
          subject: 'd-low',
        },
      ],
      [],
    ]);
  });

  it('should keep only the overrides of a rule, a level and a reason in the record', () => {
    // Act
    const read = readDeclaration('d-low', {
      isRead: true,
      value: recordOf({
        overrides: [
          'std/keep-short',
          mapOf({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          mapOf({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          mapOf({
            level: 'off',
            rule: 'std/keep-typed',
          }),
        ],
      }),
    });

    // Assert
    expect(read.record).toStrictEqual({
      books: [],
      chapters: [],
      data: [],
      name: 'd-low',
      overrides: [
        {
          level: 'should',
          reason: '  ',
          rule: 'std/keep-named',
        },
        {
          level: 'off',
          reason: undefined,
          rule: 'std/keep-typed',
        },
      ],
    });
  });
});

const DECLARATION_FIELDS = [
  'books',
  'chapters',
  'data',
  'overrides',
] as const;

const drawDeclarationValue = (draw: Draw): YamlValue =>
  draw.pick([
    drawYamlValue(draw),
    drawRecordOf(draw, DECLARATION_FIELDS),
  ]);

const checkReadsOrSaysWhy = (drawn: YamlValue): boolean => {
  const read = readDeclaration('d', {
    isRead: true,
    value: drawn,
  });

  return read.record !== undefined || read.findings.length > 0;
};

describe('readDeclaration, for any YAML value', () => {
  it(`should read a record, or find why it reads none (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawDeclarationValue, checkReadsOrSaysWhy);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });
});
