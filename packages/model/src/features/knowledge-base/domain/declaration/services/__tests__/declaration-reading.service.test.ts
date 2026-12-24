import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import type { YamlRead, YamlValue } from '../../../document/value-objects';
import { YamlKind, YamlReadStatus, YamlRefusal } from '../../../document/value-objects';
import {
  buildRecords,
  yamlValues,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildRequirement } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { buildDecodedDeclaration } from '../../value-objects/__tests__/declaration.fixtures';
import { readDeclaration, readHooks } from '../declaration-reading.service';

const buildRead = (tree: YamlValue): YamlRead => ({
  status: YamlReadStatus.Read,
  value: tree,
});

const refused: YamlRead = {
  cause: YamlRefusal.Unparsable,
  status: YamlReadStatus.Refused,
};

const emptyRecord = {
  books: [],
  chapters: [],
  exclude: [],
  name: 'd',
  overrides: [],
};

const buildFound = (code: FindingCode, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Records, code)('d', ...detail);

describe('readDeclaration', () => {
  it('should read every field of a declaration that keeps the record laws, with no finding', () => {
    // Act
    const read = readDeclaration(
      'd',
      buildDecodedDeclaration(`
        books: ["std:code", corp]
        chapters: [python]
        exclude: [vendor/**, tests/fixtures/]
        overrides:
          - { rule: std/keep-short, level: should, reason: a legacy module }
          - { chapter: std/python, level: off, reason: its own book }
        hooks: { presets-written: bun run fix }
      `),
    );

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
        name: 'd',
        overrides: [
          {
            level: 'should',
            reason: 'a legacy module',
            rule: 'std/keep-short',
          },
          {
            chapter: 'std/python',
            level: 'off',
            reason: 'its own book',
          },
        ],
      },
    });
  });

  it.each([
    {
      condition: 'writes none',
      level: '~',
    },
    {
      condition: 'writes a map',
      level: '{ should: true }',
    },
    {
      condition: 'writes a list',
      level: '[should]',
    },
  ])("should read an override's level as none when it $condition", ({ level }) => {
    // Act
    const read = readDeclaration(
      'd',
      buildDecodedDeclaration(
        `overrides: [{ rule: std/keep-short, level: ${level}, reason: a legacy module }]`,
      ),
    );

    // Assert
    expect(read).toStrictEqual({
      findings: [],
      record: {
        ...emptyRecord,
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

  it.each([
    {
      condition: 'it cannot be read',
      decoded: refused,
      finding: buildFound(FindingCode.Unreadable, YamlRefusal.Unparsable),
    },
    {
      condition: 'it is no map',
      decoded: buildRead([]),
      finding: buildFound(FindingCode.NotRecord, YamlKind.List),
    },
  ])('should find a declaration of no record when $condition', ({ decoded, finding }) => {
    // Act
    const read = readDeclaration('d', decoded);

    // Assert
    expect(read).toStrictEqual({
      findings: [
        finding,
      ],
      record: undefined,
    });
  });

  it.each([
    {
      condition: 'it is no text',
      glob: '3',
      reason: FindingReason.GlobExpected,
    },
    {
      condition: 'it is only negations',
      glob: '"!!"',
      reason: FindingReason.GlobExpected,
    },
    {
      condition: 'it starts with a negation',
      glob: '"!vendor/ours/**"',
      reason: FindingReason.NegationInExclude,
    },
    {
      condition: 'it writes alternatives in braces',
      glob: '"**/{a,b}"',
      reason: FindingReason.BraceInGlob,
    },
    {
      condition: 'it names a marker',
      glob: `"\${marker.vendor}/**"`,
      reason: FindingReason.ReferenceInExclude,
    },
  ])('should find an exclude glob a bad value when $condition', ({ glob, reason }) => {
    // Act
    const read = readDeclaration('d', buildDecodedDeclaration(`exclude: [${glob}]`));

    // Assert
    expect(read.findings).toStrictEqual([
      buildFound(FindingCode.BadValue, reason, 'exclude[1]'),
    ]);
  });

  it.each([
    {
      books: '[std, { std: [_code] }, "std: [_code]"]',
      condition: 'is a map, or a text that writes one',
      kept: buildRequirement('std'),
    },
    {
      books: '["./node_modules/acme:code", "../acme:code", ./node_modules/acme/_code]',
      condition: "is a path that leaves its unit or ends at a slice's folder",
      kept: {
        path: './node_modules/acme',
        slice: '_code',
      },
    },
  ])(
    'should find a book of the wrong type, and keep it out of the record, when it $condition',
    ({ books, kept }) => {
      // Act
      const read = readDeclaration('d', buildDecodedDeclaration(`books: ${books}`));

      // Assert
      expect(read).toStrictEqual({
        findings: [
          buildFound(FindingCode.WrongType, FindingReason.BookPartExpected, 'books[2]'),
          buildFound(FindingCode.WrongType, FindingReason.BookPartExpected, 'books[3]'),
        ],
        record: {
          ...emptyRecord,
          books: [
            kept,
          ],
        },
      });
    },
  );

  it.each([
    {
      condition: 'an event the program has none of',
      finding: buildFound(FindingCode.ExtraField, 'hooks.presets-read'),
      hooks: '{ presets-read: bun run fix }',
    },
    {
      condition: 'a command that is no text',
      finding: buildFound(
        FindingCode.WrongType,
        FindingReason.TextExpected,
        'hooks.presets-written',
      ),
      hooks: '{ presets-written: [bun] }',
    },
    {
      condition: 'a blank command',
      finding: buildFound(
        FindingCode.WrongType,
        FindingReason.TextExpected,
        'hooks.presets-written',
      ),
      hooks: '{ presets-written: " " }',
    },
    {
      condition: 'hooks that are no map',
      finding: buildFound(FindingCode.WrongType, FindingReason.MapExpected, 'hooks'),
      hooks: 'bun run fix',
    },
  ])('should find in its hooks $condition', ({ finding, hooks }) => {
    // Act
    const read = readDeclaration('d', buildDecodedDeclaration(`hooks: ${hooks}`));

    // Assert
    expect(read.findings).toStrictEqual([
      finding,
    ]);
  });

  it('should find each override of the wrong type, kept out of the record, and each with no reason or a blank one', () => {
    // Act
    const read = readDeclaration(
      'd',
      buildDecodedDeclaration(`
        overrides:
          - std/keep-short
          - { rule: std/keep-short, level: should, reason: extra, since: today }
          - { level: off, reason: no rule named }
          - { rule: std/keep-named, level: should, reason: "  " }
          - { rule: std/keep-typed, level: off }
          - { chapter: std/web, level: should }
          - { chapter: std/python, rule: std/keep-short, level: off, reason: both }
          - { chapter: 3, rule: std/keep-short, level: off, reason: a rule and a chapter of no text }
          - { chapter: std/python, rule: 3, level: off, reason: a chapter and a rule of no text }
          - { chapter: 3, level: off, reason: a chapter of no text }
      `),
    );

    // Assert
    expect(read).toStrictEqual({
      findings: [
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[1]'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[2]'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[3]'),
        buildFound(FindingCode.OverrideWithoutReason, 'std/keep-named'),
        buildFound(FindingCode.OverrideWithoutReason, 'std/keep-typed'),
        buildFound(FindingCode.OverrideWithoutReason, 'std/web'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[7]'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[8]'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[9]'),
        buildFound(FindingCode.WrongType, FindingReason.OverrideExpected, 'overrides[10]'),
      ],
      record: {
        ...emptyRecord,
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
          {
            chapter: 'std/web',
            level: 'should',
            reason: undefined,
          },
        ],
      },
    });
  });
});

const DECLARATION_FIELDS = [
  'books',
  'chapters',
  'exclude',
  'hooks',
  'overrides',
] as const;

const declarationValues = fc.oneof(yamlValues, buildRecords(DECLARATION_FIELDS));

const checkReadsOrSaysWhy = (drawn: YamlValue): boolean => {
  const read = readDeclaration('d', buildRead(drawn));

  return read.record !== undefined || read.findings.length > 0;
};

describe('readHooks', () => {
  it.each<{
    readonly condition: string;
    readonly decoded: YamlRead;
    readonly presetsWritten: string | undefined;
  }>([
    {
      condition: 'its hooks name a command after a write',
      decoded: buildDecodedDeclaration('hooks: { presets-written: bun run fix }'),
      presetsWritten: 'bun run fix',
    },
    {
      condition: 'its command after a write is blank',
      decoded: buildDecodedDeclaration('hooks: { presets-written: " " }'),
      presetsWritten: undefined,
    },
    {
      condition: 'its command after a write is no text',
      decoded: buildDecodedDeclaration('hooks: { presets-written: [bun] }'),
      presetsWritten: undefined,
    },
    {
      condition: 'it names no hooks',
      decoded: buildDecodedDeclaration('{}'),
      presetsWritten: undefined,
    },
    {
      condition: 'its hooks are no map',
      decoded: buildDecodedDeclaration('hooks: bun run fix'),
      presetsWritten: undefined,
    },
    {
      condition: 'it is no map',
      decoded: buildRead('hooks'),
      presetsWritten: undefined,
    },
    {
      condition: 'it cannot be read',
      decoded: refused,
      presetsWritten: undefined,
    },
  ])('should read the command $presetsWritten when $condition', ({ decoded, presetsWritten }) => {
    // Act
    const hooks = readHooks(decoded);

    // Assert
    expect(hooks).toStrictEqual({
      presetsWritten,
    });
  });
});

describe('readDeclaration, for any YAML value', () => {
  it('should read a record, or find why it reads none', () => {
    // Act
    const asserting = () => fc.assert(fc.property(declarationValues, checkReadsOrSaysWhy));

    // Assert
    expect(asserting).not.toThrow();
  });
});
