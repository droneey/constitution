import { describe, expect, it } from 'bun:test';

import {
  buildChapter,
  buildVocabulary,
  noMarkers,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { Declaration } from '../../value-objects';
import { buildDeclarationRecord } from '../../value-objects/__tests__/declaration.fixtures';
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
    'implementations/@django/chapter.yaml': buildChapter('requires: [python]'),
    'implementations/@django/markers.yaml': noMarkers,
    'implementations/@django/vocabulary.yaml': buildVocabulary(),
  }),
];

const buildIdle = prepareFinding(LawFamily.Names, FindingCode.OverrideBindsNothing);

const buildInOff = prepareFinding(LawFamily.Records, FindingCode.OverrideInOffChapter);

const buildNotLower = prepareFinding(LawFamily.Records, FindingCode.OverrideNotLower);

const buildNamesNothing = prepareFinding(LawFamily.Names, FindingCode.NamesNothing);

const buildNotQualified = (name: string): Finding =>
  prepareFinding(LawFamily.Records, FindingCode.BadValue)(
    'd',
    FindingReason.OverrideNotQualified,
    'overrides',
    name,
  );

describe('listUnmetFindings', () => {
  it.each([
    {
      chapters: '[django, ghost]',
      condition: 'the declaration leaves its required chapter out, an unknown chapter skipped',
      found: [
        prepareFinding(LawFamily.Dependencies, FindingCode.RequiresUnmet)('d', 'django', 'python'),
      ],
    },
    {
      chapters: '[django, python]',
      condition: 'the declaration holds every chapter its chapters require',
      found: [],
    },
  ])('should find a declared chapter unmet when $condition', ({ chapters, found }) => {
    // Arrange
    const record = buildDeclarationRecord(`{ books: ["std:code"], chapters: ${chapters} }`);
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listUnmetFindings(contents.shelf, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listIdleOverrideFindings', () => {
  it('should note an override of a rule the declaration would not bind anyway, and none of a bound or unknown rule', () => {
    // Arrange
    const record = buildDeclarationRecord(`
      books: ["std:code", "std:style"]
      overrides:
        - { rule: std/keep-retrying, level: off }
        - { rule: std/keep-short, level: off }
        - { rule: std/keep-named, level: should }
        - { rule: std/keep-ghost, level: should }
    `);
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listIdleOverrideFindings(contents, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([
      buildIdle('d', 'std/keep-retrying'),
      buildIdle('d', 'std/keep-named'),
    ]);
  });

  it.each([
    {
      condition: 'the rule has no record',
      records: buildRecords(),
    },
    {
      condition: 'the rule lies in another book than the override names',
      records: buildRecords({
        book: 'acme',
        home: 'core',
        id: 'std/keep-short',
        slice: '_code',
      }),
    },
  ])('should note no override when $condition', ({ records }) => {
    // Arrange
    const record = buildDeclarationRecord(
      '{ books: ["std:code"], overrides: [{ rule: std/keep-short, level: off }] }',
    );
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listIdleOverrideFindings(
      {
        ...contents,
        records,
      },
      'd',
      Declaration.create(record),
    );

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listOverrideFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly override: string;
  }>([
    {
      condition: 'it turns a rule off',
      found: [],
      override: '{ rule: std/keep-short, level: off }',
    },
    {
      condition: 'it lowers a MUST rule to SHOULD',
      found: [],
      override: '{ rule: std/keep-short, level: should }',
    },
    {
      condition: 'it turns a SHOULD rule off',
      found: [],
      override: '{ rule: std/keep-named, level: off }',
    },
    {
      condition: 'it lowers a rule no book holds to SHOULD',
      found: [],
      override: '{ rule: std/keep-ghost, level: should }',
    },
    {
      condition: 'it names its rule without the book',
      found: [
        buildNotQualified('keep-short'),
      ],
      override: '{ rule: keep-short, level: off }',
    },
    {
      condition: 'it names its rule with an empty book',
      found: [
        buildNotQualified('/keep-short'),
      ],
      override: '{ rule: /keep-short, level: off }',
    },
    {
      condition: 'it lowers a SHOULD rule to SHOULD',
      found: [
        buildNotLower('d', 'std/keep-named', 'should'),
      ],
      override: '{ rule: std/keep-named, level: should }',
    },
    {
      condition: 'its level is no override level',
      found: [
        buildNotLower('d', 'std/keep-short', 'may'),
      ],
      override: '{ rule: std/keep-short, level: may }',
    },
    {
      condition: 'it gives no level',
      found: [
        buildNotLower('d', 'std/keep-short'),
      ],
      override: '{ rule: std/keep-short }',
    },
    {
      condition: 'it lowers a chapter to SHOULD',
      found: [],
      override: '{ chapter: std/python, level: should }',
    },
    {
      condition: 'it names its chapter without the book',
      found: [
        buildNotQualified('python'),
      ],
      override: '{ chapter: python, level: off }',
    },
    {
      condition: 'the level of a chapter is no override level',
      found: [
        buildNotLower('d', 'std/python', 'may'),
      ],
      override: '{ chapter: std/python, level: may }',
    },
    {
      condition: 'it gives a chapter no level',
      found: [
        buildNotLower('d', 'std/python'),
      ],
      override: '{ chapter: std/python }',
    },
  ])(
    'should judge the form and the level of an override when $condition',
    ({ found, override }) => {
      // Arrange
      const record = buildDeclarationRecord(
        `{ books: ["std:code", "std:style"], overrides: [${override}] }`,
      );
      const { contents } = readDeclaredBooks(record, library);

      // Act
      const findings = listOverrideFindings(record, contents);

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listNamesFindings', () => {
  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'its chapters and overrides name records of its books',
      fields: 'chapters: [python], overrides: [{ rule: std/keep-short }, { chapter: std/python }]',
      found: [],
    },
    {
      condition: 'it lists a chapter no book holds',
      fields: 'chapters: [ghost]',
      found: [
        buildNamesNothing('d', 'declaration', 'chapters', 'ghost'),
      ],
    },
    {
      condition: 'it overrides a rule no book holds',
      fields: 'overrides: [{ rule: std/keep-ghost }]',
      found: [
        buildNamesNothing('d', 'declaration', 'overrides', 'std/keep-ghost'),
      ],
    },
    {
      condition: 'it overrides a chapter its book does not hold, or a book it does not list',
      fields: 'overrides: [{ chapter: std/ghost }, { chapter: corp/python }]',
      found: [
        buildNamesNothing('d', 'declaration', 'overrides', 'std/ghost'),
        buildNamesNothing('d', 'declaration', 'overrides', 'corp/python'),
      ],
    },
  ])(
    'should find a name of the declaration that names nothing when $condition',
    ({ fields, found }) => {
      // Arrange
      const record = buildDeclarationRecord(`{ books: ["std:code"], ${fields} }`);
      const { contents, read } = readDeclaredBooks(record, library);

      // Act
      const findings = listNamesFindings(record, contents, read.context.settings);

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listOffChapterFindings', () => {
  it('should find an override of a rule in a chapter of its book the declaration turns off, and none of another rule', () => {
    // Arrange
    const record = buildDeclarationRecord(`
      books: ["std:code", "std:style"]
      chapters: [python]
      overrides:
        - { chapter: std/python, level: off }
        - { rule: std/keep-retrying, level: off }
        - { rule: std/keep-named, level: should }
        - { rule: std/keep-short, level: should }
        - { rule: std/keep-ghost, level: off }
    `);
    const { contents } = readDeclaredBooks(record, library);

    // Act
    const findings = listOffChapterFindings(contents, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([
      buildInOff('d', 'std/keep-retrying'),
      buildInOff('d', 'std/keep-named'),
    ]);
  });

  it('should find no override of a rule that lies in another book than the override names', () => {
    // Arrange
    const record = buildDeclarationRecord(`
      overrides:
        - { rule: std/r, level: off }
        - { chapter: acme/python, level: off }
        - { chapter: std/python, level: off }
    `);
    const contents = buildContents({
      records: buildRecords({
        book: 'acme',
        home: 'python',
        id: 'std/r',
        slice: '_code',
      }),
    });

    // Act
    const findings = listOffChapterFindings(contents, 'd', Declaration.create(record));

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
