import { describe, expect, it } from 'bun:test';

import {
  conceptOf,
  mapOf,
} from '../../../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  markersOf,
  ruleOf,
  vocabularyOf,
} from '../../../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import { FindingCode } from '../../../../../domain/finding/value-objects';
import { readMeanings } from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import type { KnownGrammar } from '../../../../contracts/__tests__/syntax-trees.fake';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { bookIn, bookOf, createFakeBooks, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createCheckBook } from '../check-book.use-case';

const treed = createFakeBooks(
  {
    treed: {
      'book.yaml': {
        yaml: mapOf({
          id: 'treed',
          requires: [],
        }),
      },
      'core/chapter.yaml': chapterOf({}),
      'core/vocabulary.yaml': vocabularyOf({}),
      'core/markers.yaml': markersOf(),
      'core/_code/markers.yaml': {
        yaml: [
          mapOf({
            concept: 'code',
            host: undefined,
            id: 'code.call',
            neg: [
              'x = 1',
            ],
            pos: [
              'f(1)',
            ],
            'tree-sitter': mapOf({
              grammars: [
                'python',
              ],
              query: '(call)',
            }),
          }),
        ],
      },
      'core/_code/rules/keep-called.md': ruleOf({
        concept: 'code',
        level: 'must',
        statement: 'Every **code** does a thing.',
      }),
      'core/_code/vocabulary.yaml': vocabularyOf({
        concepts: [
          conceptOf({
            definition: '**Code** is what a machine runs.',
            id: 'code',
          }),
        ],
        'fact-types': [
          mapOf({
            id: 'code-does-thing',
            reading: '<code> does a thing',
            roles: [
              mapOf({
                concept: 'code',
                id: 'code',
              }),
            ],
            with: [],
          }),
        ],
      }),
    },
  },
  {},
);

const installedPython: readonly KnownGrammar[] = [
  {
    grammar: 'python',
    marks: new Map([
      [
        '(call)',
        new Set([
          'f(1)',
        ]),
      ],
    ]),
    syntaxErrors: new Map(),
  },
];

const checkBook = createCheckBook({
  ...fakeLibrary.ports,
  syntaxTrees: createSyntaxTreesFake([]),
});

describe('createCheckBook', () => {
  it('should find nothing in a book that keeps every law', () => {
    // Act
    const checked = checkBook({
      book: bookOf('std'),
      library: [],
    });

    // Assert
    expect([
      checked.findings,
      checked.notes,
    ]).toStrictEqual([
      [],
      [],
    ]);
  });

  it('should check a book read with the books it requires', () => {
    // Act
    const checked = checkBook({
      book: bookOf('corp'),
      library: [
        bookOf('std'),
      ],
    });

    // Assert
    expect(readMeanings(checked.findings)).toStrictEqual([
      [
        FindingCode.RefersOutsideScope,
        'module.lib',
        'concept',
        'std/module',
        'std:python',
      ],
      [
        FindingCode.NamesNothing,
        'keep-plain',
        'rule',
        'fact_type',
        'code-does-thing',
      ],
      [
        FindingCode.NamesNothing,
        'keep-tiny',
        'rule',
        'fact_type',
        'code-does-thing',
      ],
      [
        FindingCode.RecordUnused,
        'module.lib',
        'marker',
      ],
    ]);
  });

  it("should give the reading's findings among the check's", () => {
    // Act
    const checked = checkBook({
      book: bookOf('broken'),
      library: [],
    });

    // Assert
    expect(readMeanings(checked.findings)).toStrictEqual([
      [
        FindingCode.BookRecordMissing,
        'broken',
      ],
      [
        FindingCode.ChapterRecordMissing,
        'core',
        'core',
      ],
      [
        FindingCode.RecordFileMissing,
        'core',
        'markers.yaml',
      ],
      [
        FindingCode.Unreadable,
        'core/vocabulary.yaml',
        YamlRefusal.Unparsable,
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly known: readonly KnownGrammar[];
  }>([
    {
      condition: 'when the grammar is not installed',
      found: [
        [
          FindingCode.GrammarMissing,
          'code',
          'code.call',
          'python',
        ],
      ],
      known: [],
    },
    {
      condition: 'when the grammar is installed and its query marks the fixtures as they say',
      found: [],
      known: installedPython,
    },
  ])(
    "should run a tree-sitter marker's fixtures through the syntax trees port $condition",
    ({ found, known }) => {
      // Arrange
      const checkTreed = createCheckBook({
        ...treed.ports,
        syntaxTrees: createSyntaxTreesFake(known),
      });

      // Act
      const checked = checkTreed({
        book: bookIn(treed, 'treed'),
        library: [],
      });

      // Assert
      expect(readMeanings(checked.findings)).toStrictEqual(found);
    },
  );
});
