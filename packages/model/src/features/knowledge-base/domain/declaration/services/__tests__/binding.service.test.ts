import { describe, expect, it } from 'bun:test';

import { conceptOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  declarationOf,
  parameterOf,
  readStdWith,
  ruleOf,
  setOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { contentsOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import { writeVariable } from '../../../document/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { Level } from '../../../rule/value-objects';
import { requirementOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { Declaration } from '../../value-objects';
import { listBinding, listBoundRules } from '../binding.service';

const std = readStdWith();

const tightened = readStdWith({
  'languages/@python/_style/rules/keep-shorter.md': ruleOf({
    concept: 'function',
    level: 'must',
    statement: 'Every **function** in Python holds at most half its lines.',
    tightens: 'keep-short',
  }),
});

const covered = readStdWith({
  'core/_code/rules/keep-covered.md': ruleOf({
    concept: 'function',
    level: 'must',
    statement: `Every **function** is covered to ${writeVariable('parameter.min-cover')}, past ${writeVariable('parameter.allocators')} and ${writeVariable('parameter.ghost-word')}.`,
  }),
  'core/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that takes inputs.',
      }),
    ],
    parameters: [
      parameterOf({
        fallback: 60,
        id: 'min-cover',
        tighten: 'higher',
        type: 'number',
      }),
      parameterOf({
        fallback: [
          'malloc',
        ],
        id: 'allocators',
        tighten: 'superset',
        type: 'list',
      }),
    ],
  }),
  'languages/@python/chapter.yaml': chapterOf({
    'max-lines': setOf(50),
    'min-cover': setOf(80),
  }),
});

describe('listBinding', () => {
  it.each<{
    readonly condition: string;
    readonly overrides: NonNullable<Parameters<typeof declarationOf>[0]['overrides']>;
    readonly rules: ReturnType<typeof listBinding>['rules'];
  }>([
    {
      condition: 'when the declaration overrides none',
      overrides: [],
      rules: [
        {
          level: Level.Must,
          rule: 'std/keep-short',
        },
        {
          level: Level.Should,
          rule: 'std/keep-named',
        },
        {
          level: Level.Must,
          rule: 'std/keep-retrying',
        },
      ],
    },
    {
      condition: 'when the declaration lowers one to SHOULD',
      overrides: [
        {
          level: 'should',
          reason: 'a legacy module',
          rule: 'std/keep-short',
        },
      ],
      rules: [
        {
          level: Level.Should,
          rule: 'std/keep-short',
        },
        {
          level: Level.Should,
          rule: 'std/keep-named',
        },
        {
          level: Level.Must,
          rule: 'std/keep-retrying',
        },
      ],
    },
  ])(
    'should bind every rule of the declared books at its level $condition',
    ({ overrides, rules }) => {
      // Act
      const binding = listBinding(
        declarationOf({
          books: [
            requirementOf('std/_code'),
            requirementOf('std/_style'),
          ],
          chapters: [
            'python',
          ],
          overrides,
        }),
        [
          std,
        ],
      );

      // Assert
      expect(binding.rules).toStrictEqual(rules);
    },
  );

  it('should give the strictest value when a declared chapter sets one', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_code'),
          requirementOf('std/_style'),
        ],
        chapters: [
          'python',
        ],
      }),
      [
        std,
      ],
    );

    // Assert
    expect(binding.values).toStrictEqual([
      {
        parameter: 'std/max-lines',
        value: {
          kind: ValueKind.Number,
          number: 50,
        },
      },
    ]);
  });

  it('should give the default when no chapter that sets a value is declared', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_code'),
        ],
      }),
      [
        std,
      ],
    );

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
          value: {
            kind: ValueKind.Number,
            number: 100,
          },
        },
      ],
    });
  });

  it('should link a bound rule to the bound rule it tightens', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_code'),
          requirementOf('std/_style'),
        ],
        chapters: [
          'python',
        ],
      }),
      [
        tightened,
      ],
    );

    // Assert
    expect([
      binding.tightens,
      binding.targetsUnbound,
    ]).toStrictEqual([
      [
        [
          'std/keep-shorter',
          'std/keep-short',
        ],
      ],
      [],
    ]);
  });

  it('should give a bound rule whose target does not bind', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_style'),
        ],
        chapters: [
          'python',
        ],
      }),
      [
        tightened,
      ],
    );

    // Assert
    expect([
      binding.tightens,
      binding.targetsUnbound,
    ]).toStrictEqual([
      [],
      [
        [
          'std/keep-shorter',
          'std/keep-short',
        ],
      ],
    ]);
  });

  it('should link no rule the declaration leaves unbound to the bound rule it tightens', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_code'),
        ],
        chapters: [
          'python',
        ],
      }),
      [
        tightened,
      ],
    );

    // Assert
    expect([
      binding.tightens,
      binding.targetsUnbound,
    ]).toStrictEqual([
      [],
      [],
    ]);
  });

  it('should give the strictest value of each ordered number a rule reads, and no list or unknown parameter', () => {
    // Act
    const binding = listBinding(
      declarationOf({
        books: [
          requirementOf('std/_code'),
        ],
        chapters: [
          'python',
        ],
      }),
      [
        covered,
      ],
    );

    // Assert
    expect(binding.values).toStrictEqual([
      {
        parameter: 'std/min-cover',
        value: {
          kind: ValueKind.Number,
          number: 80,
        },
      },
      {
        parameter: 'std/max-lines',
        value: {
          kind: ValueKind.Number,
          number: 50,
        },
      },
    ]);
  });
});

describe('listBoundRules', () => {
  it('should bind no rule without a record', () => {
    // Arrange
    const contents = contentsOf({
      rules: new Map([
        [
          'std/lost',
          {
            about: undefined,
            factType: undefined,
            level: Level.Must,
            parameters: new Set(),
            role: undefined,
            rolePosition: undefined,
            tightens: new Set(),
          },
        ],
      ]),
    });

    // Act
    const rules = listBoundRules(
      contents,
      Declaration.create(
        declarationOf({
          books: [
            requirementOf('std/_code'),
          ],
        }),
      ),
    );

    // Assert
    expect(rules).toStrictEqual([]);
  });
});
