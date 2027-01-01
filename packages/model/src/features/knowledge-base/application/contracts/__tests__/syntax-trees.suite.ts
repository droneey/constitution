import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'bun:test';

import { FindingReason } from '../../../domain/finding/value-objects';
import type { GrammarQuestion, GrammarReading } from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import type { SyntaxTrees } from '../syntax-trees.port';
import type { KnownGrammar } from './syntax-trees.fake';

// Why: a spec runs from the package or from a copy of it, such as Stryker's sandbox,
// so the standard book is found as the package it is installed as.
const readStandardGrammar = (name: string): Uint8Array =>
  new Uint8Array(
    readFileSync(
      Bun.resolveSync(`@droneey/constitution-book-standard/grammars/${name}.wasm`, import.meta.dir),
    ),
  );

const typescriptModule = readStandardGrammar('typescript');

interface SyntaxTreesCase {
  readonly condition: string;
  readonly question: GrammarQuestion;
  readonly reading: GrammarReading;
}

interface SyntaxTreesSuiteInput {
  readonly buildTrees: (known: readonly KnownGrammar[]) => SyntaxTrees;
  readonly name: string;
}

// Why: a refused query answers none, and a query beside it still runs.
const buildRefusedQuery = (condition: string, query: string): SyntaxTreesCase => ({
  condition,
  question: {
    grammar: 'typescript',
    queries: [
      query,
      '(identifier) @id',
    ],
    texts: [
      'const a = 1;',
    ],
    wasm: typescriptModule,
  },
  reading: {
    queries: [
      undefined,
      [
        true,
      ],
    ],
    status: GrammarStatus.Read,
    syntaxErrors: [
      0,
    ],
  },
});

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
      wasm: typescriptModule,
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
      status: GrammarStatus.Read,
      syntaxErrors: [
        0,
        1,
      ],
    },
  },
  buildRefusedQuery('the grammar refuses a query', '(no_such_node) @node'),
  buildRefusedQuery("a predicate's pattern is no regex", '((identifier) @id (#match? @id "["))'),
  buildRefusedQuery('a predicate takes the wrong arguments', '((identifier) @id (#eq? @id))'),
  {
    condition: "the grammar's file is no module",
    question: {
      grammar: 'acme/cobol',
      queries: [],
      texts: [],
      wasm: new TextEncoder().encode('a parser'),
    },
    reading: {
      refusal: FindingReason.GrammarNotWasm,
      status: GrammarStatus.Refused,
    },
  },
];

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
      const trees = input.buildTrees([
        typescriptGrammar,
      ]);

      // Act
      const reading = trees.read(each.question);

      // Assert
      expect(reading).toStrictEqual(each.reading);
    });
  });
};

export { readStandardGrammar, runSyntaxTreesSuite, typescriptModule };
