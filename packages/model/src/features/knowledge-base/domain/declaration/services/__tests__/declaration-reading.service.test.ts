import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlRead, YamlValue } from '../../../document/value-objects';
import {
  writeVariable,
  YamlKind,
  YamlReadStatus,
  YamlRefusal,
} from '../../../document/value-objects';
import {
  drawRecord,
  drawYamlValue,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { listOfCode } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Draw } from '../../../shared/utils/__tests__/draws.fixtures';
import { findCounterexamples, propertySeed } from '../../../shared/utils/__tests__/draws.fixtures';
import { buildRequirement } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { readDeclaration, readHooks } from '../declaration-reading.service';

const buildRecord = (fields: Readonly<Record<string, YamlValue>>): ReadonlyMap<string, YamlValue> =>
  buildMap({
    books: [],
    chapters: [],
    exclude: [],
    overrides: [],
    ...fields,
  });

describe('readDeclaration', () => {
  it('should read every field of a declaration that keeps the record laws, with no finding', () => {
    // Act
    const read = readDeclaration('d-ok', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        books: [
          'std:code',
          'corp',
        ],
        chapters: [
          'python',
        ],
        exclude: [
          'vendor/**',
          'tests/fixtures/',
        ],
        overrides: [
          buildMap({
            level: 'should',
            reason: 'a legacy module',
            rule: 'std/keep-short',
          }),
          buildMap({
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
          buildRequirement('std:code'),
          buildRequirement('corp'),
        ],
        chapters: [
          'python',
        ],
        exclude: [
          'vendor/**',
          'tests/fixtures/',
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
      level: buildMap({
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
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          buildMap({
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
        exclude: [],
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
      status: YamlReadStatus.Refused,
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
      status: YamlReadStatus.Read,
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
        'exclude[1]',
      ],
      glob: 3,
    },
    {
      condition: 'it is only negations',
      detail: [
        FindingReason.GlobExpected,
        'exclude[1]',
      ],
      glob: '!!',
    },
    {
      condition: 'it starts with a negation',
      detail: [
        FindingReason.NegationInExclude,
        'exclude[1]',
      ],
      glob: '!vendor/ours/**',
    },
    {
      condition: 'it writes alternatives in braces',
      detail: [
        FindingReason.BraceInGlob,
        'exclude[1]',
      ],
      glob: '**/{a,b}',
    },
    {
      condition: 'it names a marker',
      detail: [
        FindingReason.ReferenceInExclude,
        'exclude[1]',
      ],
      glob: `${writeVariable('marker.vendor')}/**`,
    },
  ])('should find an exclude glob a bad value when $condition', ({ detail, glob }) => {
    // Act
    const read = readDeclaration('d-exclude', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        exclude: [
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
        subject: 'd-exclude',
      },
    ]);
  });

  it('should find a book that is neither a book nor its slice of the wrong type', () => {
    // Act
    const read = readDeclaration('d-books', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        books: [
          'std',
          buildMap({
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
      status: YamlReadStatus.Read,
      value: buildRecord({
        books: [
          'std',
          buildMap({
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
        buildRequirement('std'),
      ],
      chapters: [],
      exclude: [],
      name: 'd-books',
      overrides: [],
    });
  });

  it("should read a book named by its path, and find one whose path leaves its unit or ends at a slice's folder of the wrong type", () => {
    // Act
    const read = readDeclaration('d-paths', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        books: [
          './node_modules/acme:code',
          '../acme:code',
          './node_modules/acme/_code',
        ],
      }),
    });

    // Assert
    expect(read).toStrictEqual({
      findings: [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.BookPartExpected,
            'books[2]',
          ],
          family: LawFamily.Records,
          subject: 'd-paths',
        },
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.BookPartExpected,
            'books[3]',
          ],
          family: LawFamily.Records,
          subject: 'd-paths',
        },
      ],
      record: {
        books: [
          {
            path: './node_modules/acme',
            slice: '_code',
          },
        ],
        chapters: [],
        exclude: [],
        name: 'd-paths',
        overrides: [],
      },
    });
  });

  it.each<{
    readonly condition: string;
    readonly detail: readonly string[];
    readonly hooks: YamlValue;
  }>([
    {
      condition: 'an event the program has none of',
      detail: [
        'hooks.presets-read',
      ],
      hooks: buildMap({
        'presets-read': 'bun run fix',
      }),
    },
    {
      condition: 'a command that is no text',
      detail: [
        FindingReason.TextExpected,
        'hooks.presets-written',
      ],
      hooks: buildMap({
        'presets-written': [
          'bun',
        ],
      }),
    },
    {
      condition: 'a blank command',
      detail: [
        FindingReason.TextExpected,
        'hooks.presets-written',
      ],
      hooks: buildMap({
        'presets-written': ' ',
      }),
    },
    {
      condition: 'hooks that are no map',
      detail: [
        FindingReason.MapExpected,
        'hooks',
      ],
      hooks: 'bun run fix',
    },
  ])('should find in its hooks $condition', ({ detail, hooks }) => {
    // Act
    const read = readDeclaration('d-hooks', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        hooks,
      }),
    });

    // Assert
    expect(read.findings.map((finding) => finding.detail)).toStrictEqual([
      detail,
    ]);
  });

  it('should find nothing in hooks that name the one event with a command', () => {
    // Act
    const read = readDeclaration('d-hooks', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        hooks: buildMap({
          'presets-written': 'bun run fix',
        }),
      }),
    });

    // Assert
    expect(read.findings).toStrictEqual([]);
  });

  it('should find an override that is no rule, level and reason of the wrong type', () => {
    // Act
    const read = readDeclaration('d-low', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          'std/keep-short',
          buildMap({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          buildMap({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          buildMap({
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
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          'std/keep-short',
          buildMap({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          buildMap({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          buildMap({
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
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          buildMap({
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
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          'std/keep-short',
          buildMap({
            level: 'should',
            reason: 'extra',
            rule: 'std/keep-short',
            since: 'today',
          }),
          buildMap({
            level: 'should',
            reason: '  ',
            rule: 'std/keep-named',
          }),
          buildMap({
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
      exclude: [],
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

  it('should read an override of a chapter, and find one that names a rule and a chapter, or a chapter of no text, of the wrong type', () => {
    // Act
    const read = readDeclaration('d-off', {
      status: YamlReadStatus.Read,
      value: buildRecord({
        overrides: [
          buildMap({
            chapter: 'std/python',
            level: 'off',
            reason: 'its own book',
          }),
          buildMap({
            chapter: 'std/python',
            level: 'off',
            reason: 'both',
            rule: 'std/keep-short',
          }),
          buildMap({
            chapter: 3,
            level: 'off',
            reason: 'a rule and a chapter of no text',
            rule: 'std/keep-short',
          }),
          buildMap({
            chapter: 'std/python',
            level: 'off',
            reason: 'a chapter and a rule of no text',
            rule: 3,
          }),
          buildMap({
            chapter: 3,
            level: 'off',
            reason: 'a chapter of no text',
          }),
          buildMap({
            chapter: 'std/web',
            level: 'should',
          }),
        ],
      }),
    });

    // Assert
    expect([
      listOfCode(read.findings, FindingCode.WrongType).map(({ detail }) => detail),
      listOfCode(read.findings, FindingCode.OverrideWithoutReason).map(({ detail }) => detail),
      read.record?.overrides,
    ]).toStrictEqual([
      [
        [
          FindingReason.OverrideExpected,
          'overrides[2]',
        ],
        [
          FindingReason.OverrideExpected,
          'overrides[3]',
        ],
        [
          FindingReason.OverrideExpected,
          'overrides[4]',
        ],
        [
          FindingReason.OverrideExpected,
          'overrides[5]',
        ],
      ],
      [
        [
          'std/web',
        ],
      ],
      [
        {
          chapter: 'std/python',
          level: 'off',
          reason: 'its own book',
        },
        {
          chapter: 'std/web',
          level: 'should',
          reason: undefined,
        },
      ],
    ]);
  });
});

const DECLARATION_FIELDS = [
  'books',
  'chapters',
  'exclude',
  'hooks',
  'overrides',
] as const;

const drawDeclarationValue = (draw: Draw): YamlValue =>
  draw.pick([
    drawYamlValue(draw),
    drawRecord(draw, DECLARATION_FIELDS),
  ]);

const checkReadsOrSaysWhy = (drawn: YamlValue): boolean => {
  const read = readDeclaration('d', {
    status: YamlReadStatus.Read,
    value: drawn,
  });

  return read.record !== undefined || read.findings.length > 0;
};

describe('readHooks', () => {
  it.each<{
    readonly condition: string;
    readonly decoded: YamlRead;
    readonly presetsWritten: string | undefined;
  }>([
    {
      condition: 'when its hooks name a command after a write',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildRecord({
          hooks: buildMap({
            'presets-written': 'bun run fix',
          }),
        }),
      },
      presetsWritten: 'bun run fix',
    },
    {
      condition: 'when its command after a write is blank',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildRecord({
          hooks: buildMap({
            'presets-written': ' ',
          }),
        }),
      },
      presetsWritten: undefined,
    },
    {
      condition: 'when its command after a write is no text',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildRecord({
          hooks: buildMap({
            'presets-written': [
              'bun',
            ],
          }),
        }),
      },
      presetsWritten: undefined,
    },
    {
      condition: 'when it names no hooks',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildRecord({}),
      },
      presetsWritten: undefined,
    },
    {
      condition: 'when its hooks are no map',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildRecord({
          hooks: 'bun run fix',
        }),
      },
      presetsWritten: undefined,
    },
    {
      condition: 'when it is no map',
      decoded: {
        status: YamlReadStatus.Read,
        value: 'hooks',
      },
      presetsWritten: undefined,
    },
    {
      condition: 'when it cannot be read',
      decoded: {
        cause: YamlRefusal.Unparsable,
        status: YamlReadStatus.Refused,
      },
      presetsWritten: undefined,
    },
  ])('should read the command $presetsWritten $condition', ({ decoded, presetsWritten }) => {
    // Act
    const hooks = readHooks(decoded);

    // Assert
    expect(hooks).toStrictEqual({
      presetsWritten,
    });
  });
});

describe('readDeclaration, for any YAML value', () => {
  it(`should read a record, or find why it reads none (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawDeclarationValue, checkReadsOrSaysWhy);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });
});
