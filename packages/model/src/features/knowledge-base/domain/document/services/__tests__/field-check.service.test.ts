import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { MarkerForm, RecordField, RecordShape } from '../../value-objects';
import { readYamlMap } from '../../value-objects/__tests__/yaml-value.fixtures';
import { checkFields } from '../field-check.service';

const SUBJECT = 'spoon.path';

const buildFound = (code: FindingCode, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Records, code)(SUBJECT, ...detail);

const noForm = buildFound(
  FindingCode.MissingField,
  MarkerForm.Glob,
  MarkerForm.Regex,
  MarkerForm.TreeSitter,
  MarkerForm.Event,
);

const noGlobs = [
  buildFound(FindingCode.WrongType, FindingReason.GlobsExpected, MarkerForm.Glob),
];

const partOfReference = [
  buildFound(FindingCode.BadValue, FindingReason.ReferenceNotWhole, MarkerForm.Glob),
];

const noQuery = [
  buildFound(FindingCode.WrongType, FindingReason.QueryExpected, MarkerForm.TreeSitter),
];

describe('checkFields', () => {
  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'every field holds, one kept aside by its mark',
      fields:
        '{ _note: aside, about: { concept: spoon, role: tool }, fact-type: holds, level: must, tightens: keep-it, with: [python] }',
      found: [],
    },
    {
      condition: 'it tightens no rule',
      fields:
        '{ about: { concept: spoon, role: tool }, fact-type: holds, level: must, tightens: ~, with: [] }',
      found: [],
    },
    {
      condition: 'fields are missing, mistyped, unknown and extra',
      fields: '{ about: spoon, colour: red, level: may, tightens: other-rule, with: [python] }',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'level', 'may'),
        buildFound(FindingCode.MissingField, 'fact-type'),
        buildFound(FindingCode.WrongType, FindingReason.MapExpected, 'about'),
        buildFound(FindingCode.BadValue, FindingReason.ValueNotAllowed, 'tightens', 'other-rule'),
        buildFound(FindingCode.ExtraField, 'colour'),
      ],
    },
  ])('should find what a rule of allowed values breaks when $condition', ({ fields, found }) => {
    // Act
    const findings = checkFields(RecordShape.Rule, {
      enums: new Map([
        [
          RecordField.Level,
          new Set([
            'must',
            'should',
          ]),
        ],
        [
          RecordField.Tightens,
          new Set([
            'keep-it',
          ]),
        ],
      ]),
      fields: readYamlMap(fields),
      subject: SUBJECT,
    });

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly found: readonly Finding[];
    readonly shape: RecordShape;
  }>([
    {
      condition: "its with holds members that name no chapter's id",
      fields:
        '{ about: { concept: spoon, role: tool }, fact-type: holds, level: must, tightens: ~, with: [python, 3, false] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.ChapterIdExpected, 'with[2]'),
        buildFound(FindingCode.WrongType, FindingReason.ChapterIdExpected, 'with[3]'),
      ],
      shape: RecordShape.Rule,
    },
    {
      condition: 'its about names a colour in place of its role',
      fields:
        '{ about: { concept: spoon, colour: red }, fact-type: holds, level: must, tightens: ~, with: [] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.AboutExpected, 'about'),
      ],
      shape: RecordShape.Rule,
    },
    {
      condition: 'its about holds another key besides',
      fields:
        '{ about: { concept: spoon, role: tool, colour: red }, fact-type: holds, level: must, tightens: ~, with: [] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.AboutExpected, 'about'),
      ],
      shape: RecordShape.Rule,
    },
    {
      condition: "its about's role is no text",
      fields:
        '{ about: { concept: spoon, role: 3 }, fact-type: holds, level: must, tightens: ~, with: [] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.AboutExpected, 'about'),
      ],
      shape: RecordShape.Rule,
    },
    {
      condition: 'a nullable field and a text field hold no text',
      fields:
        '{ id: spoon, preferred: 3, admitted: [], kind-of: ~, part-of: [], with: [], definition: 3 }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.TextExpected, 'preferred'),
        buildFound(FindingCode.WrongType, FindingReason.TextOrNoneExpected, 'definition'),
      ],
      shape: RecordShape.Concept,
    },
    {
      condition: "it writes a marker's form",
      fields: '{ glob: ["**/*.spn"], requires: [], sets: {} }',
      found: [
        buildFound(FindingCode.ExtraField, 'glob'),
      ],
      shape: RecordShape.Chapter,
    },
    {
      condition: 'its list is no list and its map no map',
      fields: '{ requires: python, sets: [] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.ListExpected, 'requires'),
        buildFound(FindingCode.WrongType, FindingReason.MapExpected, 'sets'),
      ],
      shape: RecordShape.Chapter,
    },
    {
      condition: 'it writes `hooks`, which only a declaration may name',
      fields: '{ hooks: {}, id: fixture, requires: [] }',
      found: [
        buildFound(FindingCode.ExtraField, 'hooks'),
      ],
      shape: RecordShape.Book,
    },
    {
      condition: 'it leaves `hooks` out',
      fields: '{ books: [], chapters: [], exclude: [], overrides: [] }',
      found: [],
      shape: RecordShape.Declaration,
    },
    {
      condition:
        'it requires what is no book or slice of one, a slice named by its folder among them',
      fields: '{ id: fixture, requires: ["base:foundation", base/nope, 3, base/_foundation] }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.BookPartExpected, 'requires[2]'),
        buildFound(FindingCode.WrongType, FindingReason.BookPartExpected, 'requires[3]'),
        buildFound(FindingCode.WrongType, FindingReason.BookPartExpected, 'requires[4]'),
      ],
      shape: RecordShape.Book,
    },
    {
      condition: 'it writes no form, its fixtures and host allowed, its fixtures each a text',
      fields: '{ id: spoon.path, concept: spoon, host: ~, neg: [a.txt], pos: [3] }',
      found: [
        noForm,
        buildFound(FindingCode.WrongType, FindingReason.TextExpected, 'pos[1]'),
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes no form and mistypes fields, found in the order of their names',
      fields: '{ id: spoon.path, concept: spoon, with: python, host: 3 }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.TextOrNoneExpected, 'host'),
        buildFound(FindingCode.WrongType, FindingReason.ListExpected, 'with'),
        noForm,
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes two forms',
      fields: '{ id: spoon.path, concept: spoon, event: stop, glob: ["**/*.spn"] }',
      found: [
        buildFound(
          FindingCode.BadValue,
          FindingReason.FormsMany,
          MarkerForm.Glob,
          MarkerForm.Event,
        ),
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes a glob with no fixtures, and a host',
      fields: '{ id: spoon.path, concept: spoon, glob: ["**/*.spn"], host: ~ }',
      found: [
        buildFound(FindingCode.MissingField, 'pos'),
        buildFound(FindingCode.MissingField, 'neg'),
        buildFound(FindingCode.ExtraField, 'host'),
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes a regex in the core',
      fields: String.raw`{ id: spoon.path, concept: spoon, host: code, neg: [], pos: [], regex: \bspoon\b }`,
      found: [],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes a regex outside the core',
      fields: '{ id: spoon.path, concept: spoon, host: code, neg: [], pos: [], regex: (?i)spoon }',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.RegexOutsideCore, MarkerForm.Regex, '(?i)'),
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'its regex and its host are no texts',
      fields: '{ id: spoon.path, concept: spoon, host: 3, neg: [], pos: [], regex: 3 }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.TextOrNoneExpected, 'host'),
        buildFound(FindingCode.WrongType, FindingReason.TextExpected, MarkerForm.Regex),
      ],
      shape: RecordShape.Marker,
    },
    {
      condition: 'it writes an event',
      fields: '{ id: spoon.path, concept: spoon, event: stop }',
      found: [],
      shape: RecordShape.Marker,
    },
    {
      condition: 'its event is no text',
      fields: '{ id: spoon.path, concept: spoon, event: 3 }',
      found: [
        buildFound(FindingCode.WrongType, FindingReason.TextExpected, MarkerForm.Event),
      ],
      shape: RecordShape.Marker,
    },
  ])(
    'should find what the fields of a $shape break when $condition',
    ({ fields, found, shape }) => {
      // Act
      const findings = checkFields(shape, {
        fields: readYamlMap(fields),
        subject: SUBJECT,
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly glob: string;
  }>([
    {
      condition: 'globs, one excluding, and a whole reference',
      found: [],
      glob: `["**/*.spn", "!**/*.tmp", "\${marker.spoon}", "**/\${parameter.ext-word}"]`,
    },
    {
      condition: 'no list',
      found: noGlobs,
      glob: '"**/*.spn"',
    },
    {
      condition: 'an empty list',
      found: noGlobs,
      glob: '[]',
    },
    {
      condition: 'a glob of only `!` among globs',
      found: noGlobs,
      glob: '["**/*.spn", "!!"]',
    },
    {
      condition: 'a member that is no text among texts',
      found: noGlobs,
      glob: '["**/*.spn", 3]',
    },
    {
      condition: 'a glob with braces among globs',
      found: [
        buildFound(FindingCode.BadValue, FindingReason.BraceInGlob, MarkerForm.Glob),
      ],
      glob: '["**/*.spn", "**/*.{js,ts}"]',
    },
    {
      condition: 'a reference inside a glob among globs',
      found: partOfReference,
      glob: `["**/*.spn", "\${marker.spoon}/**"]`,
    },
    {
      condition: 'a part of a place, which only a preset writes',
      found: partOfReference,
      glob: `["\${marker.spoon.include}"]`,
    },
  ])('should find what a glob breaks when it holds $condition', ({ found, glob }) => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: readYamlMap(`{ id: spoon.path, concept: spoon, glob: ${glob}, neg: [], pos: [] }`),
      subject: SUBJECT,
    });

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly query: string;
  }>([
    {
      condition: 'grammars and a query',
      found: [],
      query: '{ grammars: [python], query: (call) }',
    },
    {
      condition: 'a bare text',
      found: noQuery,
      query: '(call)',
    },
    {
      condition: 'another key',
      found: noQuery,
      query: '{ grammar: python, query: (call) }',
    },
    {
      condition: 'grammars that are no list',
      found: noQuery,
      query: '{ grammars: python, query: (call) }',
    },
    {
      condition: 'no grammar',
      found: noQuery,
      query: '{ grammars: [], query: (call) }',
    },
    {
      condition: 'an empty grammar among grammars',
      found: noQuery,
      query: '{ grammars: [python, ""], query: (call) }',
    },
    {
      condition: 'a grammar that is no text',
      found: noQuery,
      query: '{ grammars: [3], query: (call) }',
    },
    {
      condition: 'a query that is no text',
      found: noQuery,
      query: '{ grammars: [python], query: 3 }',
    },
    {
      condition: 'a blank query',
      found: noQuery,
      query: '{ grammars: [python], query: "  " }',
    },
  ])('should find what a tree-sitter form breaks when it holds $condition', ({ found, query }) => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: readYamlMap(
        `{ id: spoon.path, concept: spoon, host: ~, neg: [], pos: [], tree-sitter: ${query} }`,
      ),
      subject: SUBJECT,
    });

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
