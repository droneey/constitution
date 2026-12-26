import { describe, expect, it } from 'bun:test';

import { buildYamlFile } from '../../../../../domain/book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildVocabulary,
  noMarkers,
} from '../../../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import type { Finding } from '../../../../../domain/finding/value-objects';
import { FindingCode, LawFamily } from '../../../../../domain/finding/value-objects';
import {
  prepareFinding,
  writeMeanings,
} from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import type { KnownGrammar } from '../../../../contracts/__tests__/syntax-trees.fake';
import { createSyntaxTreesFake } from '../../../../contracts/__tests__/syntax-trees.fake';
import { buildBook, createFakeBooks, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createCheckBook } from '../check-book.use-case';

const treed = createFakeBooks({
  treed: {
    'book.yaml': buildYamlFile('{ id: treed, requires: [] }'),
    'core/chapter.yaml': buildChapter(),
    'core/vocabulary.yaml': buildVocabulary(),
    'core/markers.yaml': noMarkers,
    'core/_code/markers.yaml': buildYamlFile(`
      - id: code.call
        concept: code
        host: ~
        tree-sitter: { grammars: [python], query: (call) }
        pos: [f(1)]
        neg: [x = 1]
    `),
    'core/_code/rules/keep-called.md': buildRule({
      concept: 'code',
      level: 'must',
      statement: 'Every **code** does a thing.',
    }),
    'core/_code/vocabulary.yaml': buildVocabulary(`
      concepts: [{ id: code, definition: "**Code** is what a machine runs." }]
      fact-types:
        - { id: code-does-thing, reading: <code> does a thing, roles: [{ id: code, concept: code }], with: [] }
    `),
  },
});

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
    const { findings, notes } = checkBook({
      book: buildBook('std'),
      library: [],
    });

    // Assert
    expect([
      ...findings,
      ...notes,
    ]).toStrictEqual([]);
  });

  it('should check a book read with the books it requires', () => {
    // Arrange
    const library = [
      buildBook('std'),
    ];

    // Act
    const { findings } = checkBook({
      book: buildBook('corp'),
      library,
    });

    // Assert
    expect(writeMeanings(findings)).toStrictEqual([
      'refers-outside-scope | module.lib | concept | std/module | std/python',
      'names-nothing | keep-plain | rule | fact_type | code-does-thing',
      'names-nothing | keep-tiny | rule | fact_type | code-does-thing',
      'record-unused | module.lib | marker',
    ]);
  });

  it("should give the reading's findings among the check's", () => {
    // Act
    const { findings } = checkBook({
      book: buildBook('broken'),
      library: [],
    });

    // Assert
    expect(writeMeanings(findings)).toStrictEqual([
      'book-record-missing | broken',
      'chapter-record-missing | core | core',
      'record-file-missing | core | markers.yaml',
      `unreadable | core/vocabulary.yaml | ${YamlRefusal.Unparsable}`,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly known: readonly KnownGrammar[];
  }>([
    {
      condition: 'the grammar is not installed',
      found: [
        prepareFinding(LawFamily.Markers, FindingCode.GrammarMissing)(
          'code',
          'code.call',
          'python',
        ),
      ],
      known: [],
    },
    {
      condition: 'the grammar is installed and its query marks the fixtures as they say',
      found: [],
      known: installedPython,
    },
  ])(
    "should run a tree-sitter marker's fixtures through the syntax trees port when $condition",
    ({ found, known }) => {
      // Arrange
      const checkTreed = createCheckBook({
        ...treed.ports,
        syntaxTrees: createSyntaxTreesFake(known),
      });

      // Act
      const { findings } = checkTreed({
        book: buildBook('treed', treed),
        library: [],
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});
