import { describe, expect, it } from 'bun:test';

import { buildConcept, buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { Fields, YamlValue } from '../../value-objects';
import { MarkerForm, RecordField, RecordShape, writeVariable } from '../../value-objects';
import { checkFields } from '../field-check.service';

const SUBJECT = 'spoon.path';

const spoonReference = writeVariable('marker.spoon');

const levels: ReadonlyMap<RecordField, ReadonlySet<string>> = new Map([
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
]);

const buildMarker = (form: Readonly<Record<string, YamlValue>>): Fields =>
  buildMap({
    concept: 'spoon',
    id: SUBJECT,
    ...form,
  });

describe('checkFields', () => {
  it.each<{
    readonly condition: string;
    readonly tightens: YamlValue;
  }>([
    {
      condition: 'it tightens a rule it may',
      tightens: 'keep-it',
    },
    {
      condition: 'it tightens no rule',
      tightens: undefined,
    },
  ])(
    'should find nothing in a rule that writes every field as its shape holds when $condition',
    ({ tightens }) => {
      // Act
      const findings = checkFields(RecordShape.Rule, {
        enums: levels,
        fields: buildMap({
          _note: 'kept aside',
          about: buildMap({
            concept: 'spoon',
            role: 'tool',
          }),
          'fact-type': 'holds',
          level: 'must',
          tightens,
          with: [
            'python',
          ],
        }),
        subject: SUBJECT,
      });

      // Assert
      expect(findings).toStrictEqual([]);
    },
  );

  it("should find a marker's form in a chapter as an extra field", () => {
    // Act
    const findings = checkFields(RecordShape.Chapter, {
      fields: buildMap({
        glob: [
          '**/*.spn',
        ],
        requires: [],
        sets: buildMap({}),
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ExtraField,
        SUBJECT,
        'glob',
      ],
    ]);
  });

  it('should find each missing, mistyped, unknown and extra field of a rule', () => {
    // Act
    const findings = checkFields(RecordShape.Rule, {
      enums: levels,
      fields: buildMap({
        about: 'spoon',
        colour: 'red',
        level: 'may',
        tightens: 'other-rule',
        with: [
          'python',
        ],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        SUBJECT,
        FindingReason.ValueNotAllowed,
        'level',
        'may',
      ],
      [
        FindingCode.MissingField,
        SUBJECT,
        'fact-type',
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.MapExpected,
        'about',
      ],
      [
        FindingCode.BadValue,
        SUBJECT,
        FindingReason.ValueNotAllowed,
        'tightens',
        'other-rule',
      ],
      [
        FindingCode.ExtraField,
        SUBJECT,
        'colour',
      ],
    ]);
  });

  it("should find each member of a rule's with that names no chapter's id", () => {
    // Act
    const findings = checkFields(RecordShape.Rule, {
      fields: buildMap({
        about: buildMap({
          concept: 'spoon',
          role: 'tool',
        }),
        'fact-type': 'holds',
        level: 'must',
        tightens: undefined,
        with: [
          'python',
          3,
          false,
        ],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.ChapterIdExpected,
        'with[2]',
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.ChapterIdExpected,
        'with[3]',
      ],
    ]);
  });

  it.each<{
    readonly about: YamlValue;
    readonly condition: string;
  }>([
    {
      about: buildMap({
        concept: 'spoon',
      }),
      condition: 'it names no role',
    },
    {
      about: buildMap({
        concept: 'spoon',
        role: 3,
      }),
      condition: 'its role is no text',
    },
  ])("should find a rule's about that is no {role, concept} when $condition", ({ about }) => {
    // Act
    const findings = checkFields(RecordShape.Rule, {
      fields: buildMap({
        about,
        'fact-type': 'holds',
        level: 'must',
        tightens: undefined,
        with: [],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.AboutExpected,
        'about',
      ],
    ]);
  });

  it('should find a nullable field that holds no text', () => {
    // Act
    const findings = checkFields(RecordShape.Concept, {
      fields: buildConcept({
        id: 'spoon',
        definition: 3,
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.TextOrNoneExpected,
        'definition',
      ],
    ]);
  });

  it('should find a text field that holds no text', () => {
    // Act
    const findings = checkFields(RecordShape.Concept, {
      fields: new Map<string, YamlValue>([
        ...buildConcept({
          id: 'spoon',
        }),
        [
          RecordField.Preferred,
          3,
        ],
      ]),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.TextExpected,
        'preferred',
      ],
    ]);
  });

  it('should find a list field that holds no list', () => {
    // Act
    const findings = checkFields(RecordShape.Chapter, {
      fields: buildMap({
        requires: 'python',
        sets: buildMap({}),
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.ListExpected,
        'requires',
      ],
    ]);
  });

  it('should find a chapter whose sets is no map', () => {
    // Act
    const findings = checkFields(RecordShape.Chapter, {
      fields: buildMap({
        requires: [],
        sets: [],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.MapExpected,
        'sets',
      ],
    ]);
  });

  it('should find a `hooks` field outside a declaration, the one record that may name it', () => {
    // Act
    const findings = checkFields(RecordShape.Book, {
      fields: buildMap({
        hooks: buildMap({}),
        id: 'fixture',
        requires: [],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.ExtraField,
        SUBJECT,
        'hooks',
      ],
    ]);
  });

  it('should find no field missing in a declaration that leaves `hooks` out', () => {
    // Act
    const findings = checkFields(RecordShape.Declaration, {
      fields: buildMap({
        books: [],
        chapters: [],
        exclude: [],
        overrides: [],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find each required book that is no book or slice of one, a slice named by its folder among them', () => {
    // Act
    const findings = checkFields(RecordShape.Book, {
      fields: buildMap({
        id: 'fixture',
        requires: [
          'base:foundation',
          'base/nope',
          3,
          'base/_foundation',
        ],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.BookPartExpected,
        'requires[2]',
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.BookPartExpected,
        'requires[3]',
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.BookPartExpected,
        'requires[4]',
      ],
    ]);
  });

  it('should find a marker that writes no form, its fixtures and host allowed, its fixtures each a text', () => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker({
        host: undefined,
        neg: [
          'a.txt',
        ],
        pos: [
          3,
        ],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.MissingField,
        SUBJECT,
        MarkerForm.Glob,
        MarkerForm.Regex,
        MarkerForm.TreeSitter,
        MarkerForm.Event,
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.TextExpected,
        'pos[1]',
      ],
    ]);
  });

  it('should find each mistyped field a marker of no form may write, in the order of their names', () => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker({
        host: 3,
        with: 'python',
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.TextOrNoneExpected,
        'host',
      ],
      [
        FindingCode.WrongType,
        SUBJECT,
        FindingReason.ListExpected,
        'with',
      ],
      [
        FindingCode.MissingField,
        SUBJECT,
        MarkerForm.Glob,
        MarkerForm.Regex,
        MarkerForm.TreeSitter,
        MarkerForm.Event,
      ],
    ]);
  });

  it('should find a marker that writes two forms', () => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker({
        event: 'stop',
        glob: [
          '**/*.spn',
        ],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        SUBJECT,
        FindingReason.FormsMany,
        MarkerForm.Glob,
        MarkerForm.Event,
      ],
    ]);
  });

  it('should find the fixtures a glob marker owes, and its host as an extra field', () => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker({
        glob: [
          '**/*.spn',
        ],
        host: undefined,
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.MissingField,
        SUBJECT,
        'pos',
      ],
      [
        FindingCode.MissingField,
        SUBJECT,
        'neg',
      ],
      [
        FindingCode.ExtraField,
        SUBJECT,
        'host',
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly meanings: readonly (readonly string[])[];
    readonly glob: YamlValue;
  }>([
    {
      condition: 'globs, one excluding, and a whole reference',
      meanings: [],
      glob: [
        '**/*.spn',
        '!**/*.tmp',
        spoonReference,
        `**/${writeVariable('parameter.ext-word')}`,
      ],
    },
    {
      condition: 'no list',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.GlobsExpected,
          MarkerForm.Glob,
        ],
      ],
      glob: '**/*.spn',
    },
    {
      condition: 'an empty list',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.GlobsExpected,
          MarkerForm.Glob,
        ],
      ],
      glob: [],
    },
    {
      condition: 'a glob of only `!` among globs',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.GlobsExpected,
          MarkerForm.Glob,
        ],
      ],
      glob: [
        '**/*.spn',
        '!!',
      ],
    },
    {
      condition: 'a member that is no text among texts',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.GlobsExpected,
          MarkerForm.Glob,
        ],
      ],
      glob: [
        '**/*.spn',
        3,
      ],
    },
    {
      condition: 'a glob with braces among globs',
      meanings: [
        [
          FindingCode.BadValue,
          SUBJECT,
          FindingReason.BraceInGlob,
          MarkerForm.Glob,
        ],
      ],
      glob: [
        '**/*.spn',
        '**/*.{js,ts}',
      ],
    },
    {
      condition: 'a reference inside a glob among globs',
      meanings: [
        [
          FindingCode.BadValue,
          SUBJECT,
          FindingReason.ReferenceNotWhole,
          MarkerForm.Glob,
        ],
      ],
      glob: [
        '**/*.spn',
        `${spoonReference}/**`,
      ],
    },
    {
      condition: 'a part of a place, which only a preset writes',
      meanings: [
        [
          FindingCode.BadValue,
          SUBJECT,
          FindingReason.ReferenceNotWhole,
          MarkerForm.Glob,
        ],
      ],
      glob: [
        writeVariable('marker.spoon.include'),
      ],
    },
  ])('should find what a glob breaks when it holds $condition', ({ glob, meanings }) => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker({
        glob,
        neg: [],
        pos: [],
      }),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual(meanings);
  });

  it.each<{
    readonly condition: string;
    readonly meanings: readonly (readonly string[])[];
    readonly query: YamlValue;
  }>([
    {
      condition: 'grammars and a query',
      meanings: [],
      query: buildMap({
        grammars: [
          'python',
        ],
        query: '(call)',
      }),
    },
    {
      condition: 'a bare text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: '(call)',
    },
    {
      condition: 'another key',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammar: 'python',
        query: '(call)',
      }),
    },
    {
      condition: 'grammars that are no list',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: 'python',
        query: '(call)',
      }),
    },
    {
      condition: 'no grammar',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: [],
        query: '(call)',
      }),
    },
    {
      condition: 'an empty grammar among grammars',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: [
          'python',
          '',
        ],
        query: '(call)',
      }),
    },
    {
      condition: 'a grammar that is no text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: [
          3,
        ],
        query: '(call)',
      }),
    },
    {
      condition: 'a query that is no text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: [
          'python',
        ],
        query: 3,
      }),
    },
    {
      condition: 'a blank query',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.QueryExpected,
          MarkerForm.TreeSitter,
        ],
      ],
      query: buildMap({
        grammars: [
          'python',
        ],
        query: '  ',
      }),
    },
  ])(
    'should find what a tree-sitter form breaks when it holds $condition',
    ({ meanings, query }) => {
      // Act
      const findings = checkFields(RecordShape.Marker, {
        fields: buildMarker({
          host: undefined,
          neg: [],
          pos: [],
          'tree-sitter': query,
        }),
        subject: SUBJECT,
      });

      // Assert
      expect(readMeanings(findings)).toStrictEqual(meanings);
    },
  );

  it.each<{
    readonly condition: string;
    readonly meanings: readonly (readonly string[])[];
    readonly form: Readonly<Record<string, YamlValue>>;
  }>([
    {
      condition: 'a regex in the core',
      meanings: [],
      form: {
        host: 'code',
        neg: [],
        pos: [],
        regex: String.raw`\bspoon\b`,
      },
    },
    {
      condition: 'a regex outside the core',
      meanings: [
        [
          FindingCode.BadValue,
          SUBJECT,
          FindingReason.RegexOutsideCore,
          MarkerForm.Regex,
          '(?i)',
        ],
      ],
      form: {
        host: 'code',
        neg: [],
        pos: [],
        regex: '(?i)spoon',
      },
    },
    {
      condition: 'a regex that is no text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.TextExpected,
          MarkerForm.Regex,
        ],
      ],
      form: {
        host: 'code',
        neg: [],
        pos: [],
        regex: 3,
      },
    },
    {
      condition: 'a host that is no text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.TextOrNoneExpected,
          'host',
        ],
      ],
      form: {
        host: 3,
        neg: [],
        pos: [],
        regex: 'spoon',
      },
    },
    {
      condition: 'an event',
      meanings: [],
      form: {
        event: 'stop',
      },
    },
    {
      condition: 'an event that is no text',
      meanings: [
        [
          FindingCode.WrongType,
          SUBJECT,
          FindingReason.TextExpected,
          MarkerForm.Event,
        ],
      ],
      form: {
        event: 3,
      },
    },
  ])('should find what a marker breaks when it writes $condition', ({ form, meanings }) => {
    // Act
    const findings = checkFields(RecordShape.Marker, {
      fields: buildMarker(form),
      subject: SUBJECT,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual(meanings);
  });
});
