import { describe, expect, it } from 'bun:test';

import type { GrammarQuestion, GrammarReading } from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../syntax-trees.port';
import type { KnownGrammar } from './syntax-trees.fake';

interface SyntaxTreesCase {
  readonly condition: string;
  readonly question: GrammarQuestion;
  readonly reading: GrammarReading;
}

interface SyntaxTreesSuiteInput {
  readonly name: string;
  // Why: the cases read `typescript` and find `cobol` missing, so the trees hold the one grammar alone.
  readonly treesOf: (known: readonly KnownGrammar[]) => SyntaxTrees;
}

const syntaxTreesCases: readonly SyntaxTreesCase[] = [
  {
    condition: 'each query runs over every text once parsed, the second text with one error',
    question: {
      grammar: 'typescript',
      queries: [
        '(identifier) @id',
        '(class_declaration) @class',
      ],
      texts: [
        'const a = 1;',
        'const = ;',
      ],
    },
    reading: {
      queries: [
        [
          true,
          false,
        ],
        [
          false,
          false,
        ],
      ],
      status: GrammarStatus.Installed,
      syntaxErrors: [
        0,
        1,
      ],
    },
  },
  {
    condition: 'the grammar refuses a query',
    question: {
      grammar: 'typescript',
      queries: [
        '(no_such_node) @node',
        '(identifier) @id',
      ],
      texts: [
        'const a = 1;',
      ],
    },
    reading: {
      queries: [
        undefined,
        [
          true,
        ],
      ],
      status: GrammarStatus.Installed,
      syntaxErrors: [
        0,
      ],
    },
  },
  {
    condition: "a predicate's pattern is no regex",
    question: {
      grammar: 'typescript',
      queries: [
        '((identifier) @id (#match? @id "["))',
        '(identifier) @id',
      ],
      texts: [
        'const a = 1;',
      ],
    },
    reading: {
      queries: [
        undefined,
        [
          true,
        ],
      ],
      status: GrammarStatus.Installed,
      syntaxErrors: [
        0,
      ],
    },
  },
  {
    condition: 'a predicate takes the wrong arguments',
    question: {
      grammar: 'typescript',
      queries: [
        '((identifier) @id (#eq? @id))',
        '(identifier) @id',
      ],
      texts: [
        'const a = 1;',
      ],
    },
    reading: {
      queries: [
        undefined,
        [
          true,
        ],
      ],
      status: GrammarStatus.Installed,
      syntaxErrors: [
        0,
      ],
    },
  },
  {
    condition: 'the grammar is not installed',
    question: {
      grammar: 'cobol',
      queries: [
        '(identifier) @id',
      ],
      texts: [
        'a',
      ],
    },
    reading: {
      status: GrammarStatus.Missing,
    },
  },
];

// Why: what the typescript grammar gives for the cases' texts, never a case's whole reading, so a fake told it composes
// each reading itself.
const typescriptGrammar: KnownGrammar = {
  grammar: 'typescript',
  marks: new Map([
    [
      '(identifier) @id',
      new Set([
        'const a = 1;',
      ]),
    ],
    [
      '(class_declaration) @class',
      new Set(),
    ],
  ]),
  syntaxErrors: new Map([
    [
      'const = ;',
      1,
    ],
  ]),
};

const runSyntaxTreesSuite = (input: SyntaxTreesSuiteInput): void => {
  describe(`${input.name}: the SyntaxTrees contract`, () => {
    it.each(syntaxTreesCases)('should read the texts in the grammar when $condition', (each) => {
      // Arrange
      const trees = input.treesOf([
        typescriptGrammar,
      ]);

      // Act
      const reading = trees.read(each.question);

      // Assert
      expect(reading).toStrictEqual(each.reading);
    });
  });
};

export { runSyntaxTreesSuite };
