import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildVocabulary,
  noMarkers,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import { buildDeclarationRecord } from '../../../declaration/value-objects/__tests__/declaration.fixtures';
import type { Built } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { checkDeclaration } from '../declaration-check.service';

const rubyFiles: BookFilesOf = {
  'implementations/@django/chapter.yaml': buildChapter('requires: [python]'),
  'implementations/@django/markers.yaml': noMarkers,
  'implementations/@django/vocabulary.yaml': buildVocabulary(),
  'languages/@go/chapter.yaml': buildChapter(),
  'languages/@go/markers.yaml': buildYamlFile(
    `- { id: gem.build, concept: gem, event: "build-\${parameter.clash-word}" }`,
  ),
  'languages/@go/vocabulary.yaml': buildVocabulary(),
  'languages/@ruby/chapter.yaml': buildChapter(),
  'languages/@ruby/markers.yaml': buildYamlFile(`
    - { id: gem.path, concept: gem, glob: ["**/*.rb"], pos: [src/a.rb], neg: [src/a.py] }
    - { id: gem.content, concept: gem, host: ~, regex: "\${parameter.clash-word}", pos: [a gem], neg: [a stone] }
    - id: gem.call
      concept: gem
      host: ~
      tree-sitter: { grammars: [ruby], query: "(call) @\${parameter.clash-word}" }
      pos: [f(1)]
      neg: [x = 1]
  `),
  'languages/@ruby/vocabulary.yaml': buildVocabulary(`
    concepts: [{ id: gem, kind-of: code, definition: A **gem** is **code** in Ruby. }]
    parameters: [{ id: clash-word, type: text, default: gem, tighten: ~ }]
  `),
};

const buildPack = (id: string, word: string): ReadBook =>
  buildReadBook(id, {
    'book.yaml': buildYamlFile(`{ id: ${id}, requires: [std] }`),
    'core/chapter.yaml': buildChapter(`sets: { std/clash-word: { value: ${word}, in: [] } }`),
    'core/markers.yaml': noMarkers,
    'core/vocabulary.yaml': buildVocabulary(),
  });

const library = [
  readStdWith(rubyFiles),
  buildPack('corp', 'Fault'),
  buildPack('rival', 'Fiasco'),
];

const buildNotLower = prepareFinding(LawFamily.Records, FindingCode.OverrideNotLower);

const buildNamesNothing = prepareFinding(LawFamily.Names, FindingCode.NamesNothing);

const clashFindings = [
  prepareFinding(LawFamily.Values, FindingCode.SetClash)('std/clash-word', 'd'),
];

const buildRead = (fields: string): Built<DeclarationRecord | undefined> => ({
  findings: [],
  record: buildDeclarationRecord(fields),
});

describe('checkDeclaration', () => {
  it('should give only the findings of its reading when a declaration reads as no record', () => {
    // Arrange
    const unread = prepareFinding(LawFamily.Records, FindingCode.NotRecord)('d', 'a list');

    // Act
    const checked = checkDeclaration(
      {
        findings: [
          unread,
        ],
        record: undefined,
      },
      library,
    );

    // Assert
    expect(checked).toStrictEqual({
      findings: [
        unread,
      ],
      notes: [],
    });
  });

  it('should find nothing when the declaration keeps every law', () => {
    // Act
    const checked = checkDeclaration(
      buildRead(`
        books: ["std:code", "std:style"]
        chapters: [python]
        overrides:
          - { rule: std/keep-short, level: should, reason: a legacy module }
          - { rule: std/keep-retrying, level: off, reason: nothing here retries }
      `),
      library,
    );

    // Assert
    expect(checked).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'an override that names no book',
      fields: `
        books: ["std:code"]
        overrides: [{ rule: keep-short, level: should, reason: a bare id }]
      `,
      found: [
        prepareFinding(LawFamily.Records, FindingCode.BadValue)(
          'd',
          FindingReason.OverrideNotQualified,
          'overrides',
          'keep-short',
        ),
      ],
    },
    {
      condition: 'overrides that lower nothing and names the library does not hold',
      fields: `
        books: ["std:code", "std:style", ghost]
        chapters: [python, phantom]
        overrides:
          - { rule: std/keep-short, level: must, reason: a stricter level }
          - { rule: std/keep-short, reason: no level written }
          - { rule: std/keep-named, level: should, reason: already a should }
          - { rule: std/keep-ghost, level: off, reason: no such rule }
          - { rule: std/keep-retrying, level: off, reason: nothing here retries }
      `,
      found: [
        buildNotLower('d', 'std/keep-short', 'must'),
        buildNotLower('d', 'std/keep-short'),
        buildNotLower('d', 'std/keep-named', 'should'),
        buildNamesNothing('d', 'declaration', 'books', 'ghost'),
        buildNamesNothing('d', 'declaration', 'chapters', 'phantom'),
        buildNamesNothing('d', 'declaration', 'overrides', 'std/keep-ghost'),
      ],
    },
    {
      condition:
        "two packs' values apart, which a glob, a regex and a query of a declared chapter's markers read",
      fields: '{ books: ["std:code", corp, rival], chapters: [ruby] }',
      found: clashFindings,
    },
    {
      condition: "two packs' values apart, which an event of a declared chapter's marker reads",
      fields: '{ books: ["std:code", corp, rival], chapters: [go] }',
      found: clashFindings,
    },
    {
      condition: "two packs' values apart, which no marker of a declared chapter reads",
      fields: '{ books: ["std:code", corp, rival] }',
      found: [],
    },
    {
      condition:
        'a chapter whose required chapter is left out, and a bound rule whose value no book gives',
      fields: '{ books: ["std:style"], chapters: [django] }',
      found: [
        prepareFinding(LawFamily.Dependencies, FindingCode.RequiresUnmet)('d', 'django', 'python'),
        prepareFinding(LawFamily.Values, FindingCode.ValueUnset)(
          'd',
          'std/keep-retrying',
          'std/owed-limit',
        ),
      ],
    },
  ])('should find what breaks a law when it holds $condition', ({ fields, found }) => {
    // Act
    const { findings } = checkDeclaration(buildRead(fields), library);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
