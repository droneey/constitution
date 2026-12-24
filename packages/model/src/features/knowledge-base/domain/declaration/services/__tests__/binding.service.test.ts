import { describe, expect, it } from 'bun:test';

import { buildConcept } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildSet,
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { buildNumber } from '../../../parameter/value-objects/__tests__/parameter.fixtures';
import { Level } from '../../../rule/value-objects';
import type { Binding } from '../../value-objects';
import { Declaration } from '../../value-objects';
import { buildDeclarationRecord } from '../../value-objects/__tests__/declaration.fixtures';
import { listBinding, listBoundRules } from '../binding.service';
import { readDeclaredBooks } from '../declared-books.service';

const std = readStdWith();

const tightened = readStdWith({
  'languages/@python/_style/rules/keep-shorter.md': buildRule({
    concept: 'function',
    level: 'must',
    statement: 'Every **function** in Python holds at most half its lines.',
    tightens: 'keep-short',
  }),
});

const covered = readStdWith({
  'core/_code/rules/keep-covered.md': buildRule({
    concept: 'function',
    level: 'must',
    statement: `Every **function** is covered to \${parameter.min-cover}, past \${parameter.allocators} and \${parameter.ghost-word}.`,
  }),
  'core/_code/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'function',
        kindOf: 'code',
      }),
    ],
    parameters: readYaml(`
      - { id: min-cover, type: number, default: 60, tighten: higher }
      - { id: allocators, type: list, default: [malloc], tighten: superset }
    `),
  }),
  'languages/@python/chapter.yaml': buildChapter({
    'max-lines': buildSet(50),
    'min-cover': buildSet(80),
  }),
});

const shortened: Binding['tightens'][number] = [
  'std/keep-shorter',
  'std/keep-short',
];

describe('listBinding', () => {
  it.each<{
    readonly condition: string;
    readonly levels: Readonly<Record<string, Level>>;
    readonly overrides: string;
  }>([
    {
      condition: 'the declaration overrides none',
      levels: {
        'std/keep-short': Level.Must,
        'std/keep-named': Level.Should,
        'std/keep-retrying': Level.Must,
      },
      overrides: '[]',
    },
    {
      condition: 'the declaration lowers one to SHOULD',
      levels: {
        'std/keep-short': Level.Should,
        'std/keep-named': Level.Should,
        'std/keep-retrying': Level.Must,
      },
      overrides: '[{ rule: std/keep-short, level: should }]',
    },
    {
      condition: 'the declaration lowers a chapter of its book, and not of another',
      levels: {
        'std/keep-short': Level.Must,
        'std/keep-named': Level.Should,
        'std/keep-retrying': Level.Should,
      },
      overrides: '[{ chapter: std/python, level: should }, { chapter: acme/core, level: should }]',
    },
    {
      condition: 'the declaration turns a chapter of its book off',
      levels: {
        'std/keep-short': Level.Must,
      },
      overrides: '[{ chapter: std/python, level: off }]',
    },
  ])(
    'should bind every rule of the declared books at its level when $condition',
    ({ levels, overrides }) => {
      // Act
      const { rules } = listBinding(
        buildDeclarationRecord(
          `{ books: ["std:code", "std:style"], chapters: [python], overrides: ${overrides} }`,
        ),
        [
          std,
        ],
      );

      // Assert
      expect(
        rules.map(({ level, rule }) => [
          rule,
          level,
        ]),
      ).toStrictEqual(Object.entries(levels));
    },
  );

  it('should give the default when no chapter that sets a value is declared', () => {
    // Act
    const binding = listBinding(buildDeclarationRecord('books: ["std:code"]'), [
      std,
    ]);

    // Assert
    expect(binding).toStrictEqual({
      rules: [
        {
          level: Level.Must,
          rule: 'std/keep-short',
        },
      ],
      targetsUnbound: [],
      tightens: [],
      values: [
        {
          parameter: 'std/max-lines',
          value: buildNumber(100),
        },
      ],
    });
  });

  it.each([
    {
      books: '["std:code", "std:style"]',
      condition: 'both bind',
      targetsUnbound: [],
      tightens: [
        shortened,
      ],
    },
    {
      books: '["std:style"]',
      condition: 'only the rule binds, as a link whose target does not',
      targetsUnbound: [
        shortened,
      ],
      tightens: [],
    },
    {
      books: '["std:code"]',
      condition: 'only the target binds, as no link',
      targetsUnbound: [],
      tightens: [],
    },
  ])(
    'should link a rule to the rule it tightens when $condition',
    ({ books, targetsUnbound, tightens }) => {
      // Act
      const read = listBinding(buildDeclarationRecord(`{ books: ${books}, chapters: [python] }`), [
        tightened,
      ]);

      // Assert
      expect([
        read.targetsUnbound,
        read.tightens,
      ]).toStrictEqual([
        targetsUnbound,
        tightens,
      ]);
    },
  );

  it('should give the strictest value of each ordered number a rule reads, and no list or unknown parameter', () => {
    // Act
    const binding = listBinding(
      buildDeclarationRecord('{ books: ["std:code"], chapters: [python] }'),
      [
        covered,
      ],
    );

    // Assert
    expect(binding.values).toStrictEqual([
      {
        parameter: 'std/min-cover',
        value: buildNumber(80),
      },
      {
        parameter: 'std/max-lines',
        value: buildNumber(50),
      },
    ]);
  });
});

describe('listBoundRules', () => {
  it('should bind no rule without a record', () => {
    // Arrange
    const record = buildDeclarationRecord('books: ["std:code"]');
    const { contents } = readDeclaredBooks(record, [
      std,
    ]);

    // Act
    const rules = listBoundRules(
      {
        ...contents,
        records: new Map(),
      },
      Declaration.create(record),
    );

    // Assert
    expect(rules).toStrictEqual([]);
  });
});
