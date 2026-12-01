import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { DeclarationFields } from '../../../book/value-objects/__tests__/std-book.fixtures';
import {
  buildChapter,
  buildDeclaration,
  buildMarkers,
  buildParameter,
  buildSet,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { DeclarationRecord } from '../../../declaration/value-objects';
import type { Built } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { buildRequirement } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { checkDeclaration } from '../declaration-check.service';

const rubyFiles: BookFilesOf = {
  'implementations/@django/chapter.yaml': buildChapter({}, [
    'python',
  ]),
  'implementations/@django/markers.yaml': buildMarkers(),
  'implementations/@django/vocabulary.yaml': buildVocabulary({}),
  'languages/@go/chapter.yaml': buildChapter({}),
  'languages/@go/markers.yaml': buildMarkers([
    buildMap({
      concept: 'gem',
      event: `build-${writeVariable('parameter.clash-word')}`,
      id: 'gem.build',
    }),
  ]),
  'languages/@go/vocabulary.yaml': buildVocabulary({}),
  'languages/@ruby/chapter.yaml': buildChapter({}),
  'languages/@ruby/markers.yaml': buildMarkers([
    buildMap({
      concept: 'gem',
      glob: [
        '**/*.rb',
      ],
      id: 'gem.path',
      neg: [
        'src/a.py',
      ],
      pos: [
        'src/a.rb',
      ],
    }),
    buildMap({
      concept: 'gem',
      host: undefined,
      id: 'gem.content',
      neg: [
        'a stone',
      ],
      pos: [
        'a gem',
      ],
      regex: writeVariable('parameter.clash-word'),
    }),
    buildMap({
      concept: 'gem',
      host: undefined,
      id: 'gem.call',
      neg: [
        'x = 1',
      ],
      pos: [
        'f(1)',
      ],
      'tree-sitter': buildMap({
        grammars: [
          'ruby',
        ],
        query: `(call) @${writeVariable('parameter.clash-word')}`,
      }),
    }),
  ]),
  'languages/@ruby/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'gem',
        kindOf: 'code',
        definition: 'A **gem** is **code** in Ruby.',
      }),
    ],
    parameters: [
      buildParameter({
        fallback: 'gem',
        id: 'clash-word',
        tighten: undefined,
        type: 'text',
      }),
    ],
  }),
};

const buildPack = (id: string, word: string): ReadBook =>
  buildReadBook(id, {
    'book.yaml': {
      yaml: buildMap({
        id,
        requires: [
          'std',
        ],
      }),
    },
    'core/chapter.yaml': buildChapter({
      'std/clash-word': buildSet(word),
    }),
    'core/markers.yaml': buildMarkers(),
    'core/vocabulary.yaml': buildVocabulary({}),
  });

const library = [
  readStdWith(rubyFiles),
  buildPack('corp', 'Fault'),
  buildPack('rival', 'Fiasco'),
];

const clashFindings: readonly Finding[] = [
  {
    code: FindingCode.SetClash,
    detail: [
      'd',
    ],
    family: LawFamily.Values,
    subject: 'std/clash-word',
  },
];

const buildRead = (fields: DeclarationFields): Built<DeclarationRecord | undefined> => ({
  findings: [],
  record: buildDeclaration(fields),
});

describe('checkDeclaration', () => {
  it('should give only the findings of its reading when a declaration reads as no record', () => {
    // Arrange
    const unread = {
      code: FindingCode.NotRecord,
      detail: [
        'a list',
      ],
      family: LawFamily.Records,
      subject: 'd',
    };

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
      buildRead({
        books: [
          buildRequirement('std:code'),
          buildRequirement('std:style'),
        ],
        chapters: [
          'python',
        ],
        overrides: [
          {
            level: 'should',
            reason: 'a legacy module',
            rule: 'std/keep-short',
          },
          {
            level: 'off',
            reason: 'nothing here retries',
            rule: 'std/keep-retrying',
          },
        ],
      }),
      library,
    );

    // Assert
    expect(checked).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it('should find an override that names no book a bad value', () => {
    // Act
    const checked = checkDeclaration(
      buildRead({
        books: [
          buildRequirement('std:code'),
        ],
        overrides: [
          {
            level: 'should',
            reason: 'a bare id',
            rule: 'keep-short',
          },
        ],
      }),
      library,
    );

    // Assert
    expect(checked.findings).toStrictEqual([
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
    ]);
  });

  it('should find overrides that lower nothing and names the library does not hold', () => {
    // Act
    const checked = checkDeclaration(
      buildRead({
        books: [
          buildRequirement('std:code'),
          buildRequirement('std:style'),
          buildRequirement('ghost'),
        ],
        chapters: [
          'python',
          'phantom',
        ],
        overrides: [
          {
            level: 'must',
            reason: 'a stricter level',
            rule: 'std/keep-short',
          },
          {
            level: undefined,
            reason: 'no level written',
            rule: 'std/keep-short',
          },
          {
            level: 'should',
            reason: 'already a should',
            rule: 'std/keep-named',
          },
          {
            level: 'off',
            reason: 'no such rule',
            rule: 'std/keep-ghost',
          },
          {
            level: 'off',
            reason: 'nothing here retries',
            rule: 'std/keep-retrying',
          },
        ],
      }),
      library,
    );

    // Assert
    expect(checked.findings).toStrictEqual([
      {
        code: FindingCode.OverrideNotLower,
        detail: [
          'std/keep-short',
          'must',
        ],
        family: LawFamily.Records,
        subject: 'd',
      },
      {
        code: FindingCode.OverrideNotLower,
        detail: [
          'std/keep-short',
        ],
        family: LawFamily.Records,
        subject: 'd',
      },
      {
        code: FindingCode.OverrideNotLower,
        detail: [
          'std/keep-named',
          'should',
        ],
        family: LawFamily.Records,
        subject: 'd',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'declaration',
          'books',
          'ghost',
        ],
        family: LawFamily.Names,
        subject: 'd',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'declaration',
          'chapters',
          'phantom',
        ],
        family: LawFamily.Names,
        subject: 'd',
      },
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
    ]);
  });

  it.each<{
    readonly chapters: readonly string[];
    readonly condition: string;
    readonly findings: readonly Finding[];
  }>([
    {
      chapters: [
        'ruby',
      ],
      condition: "a glob, a regex and a query of a declared chapter's markers read them",
      findings: clashFindings,
    },
    {
      chapters: [
        'go',
      ],
      condition: "an event of a declared chapter's marker reads them",
      findings: clashFindings,
    },
    {
      chapters: [],
      condition: 'no declared chapter has a marker that reads them',
      findings: [],
    },
  ])("should find two packs' values apart a clash when $condition", ({ chapters, findings }) => {
    // Act
    const checked = checkDeclaration(
      buildRead({
        books: [
          buildRequirement('std:code'),
          buildRequirement('corp'),
          buildRequirement('rival'),
        ],
        chapters,
      }),
      library,
    );

    // Assert
    expect(checked.findings).toStrictEqual(findings);
  });

  it('should find a chapter whose required chapter is left out, and a bound rule whose value no book gives', () => {
    // Act
    const checked = checkDeclaration(
      buildRead({
        books: [
          buildRequirement('std:style'),
        ],
        chapters: [
          'django',
        ],
      }),
      library,
    );

    // Assert
    expect(checked.findings).toStrictEqual([
      {
        code: FindingCode.RequiresUnmet,
        detail: [
          'django',
          'python',
        ],
        family: LawFamily.Dependencies,
        subject: 'd',
      },
      {
        code: FindingCode.ValueUnset,
        detail: [
          'std/keep-retrying',
          'std/owed-limit',
        ],
        family: LawFamily.Values,
        subject: 'd',
      },
    ]);
  });
});
