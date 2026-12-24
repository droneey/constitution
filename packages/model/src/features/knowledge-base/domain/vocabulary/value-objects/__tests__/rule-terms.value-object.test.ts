import { describe, expect, it } from 'bun:test';

import { DefinitionTerms, RuleTerms } from '../rule-terms.value-object';
import { buildRule, buildRuleTerms, readBookWords, readConcept } from './vocabulary.fixtures';

const words = readBookWords(`
  - { id: rule, preferred: rule, admitted: [norm] }
  - { id: law, preferred: law }
  - { id: record-a, preferred: record }
  - { id: record-b, preferred: record }
  - { id: rule-file, preferred: rule file }
  - { id: surrender, preferred: surrender, admitted: [give up] }
  - { id: snake, chapter: python, preferred: snake }
  - { id: test-file, chapter: python, preferred: test file }
`);

const readTerms = (statement: string, bookWords = words): RuleTerms =>
  RuleTerms.read(
    bookWords,
    buildRule({
      id: 'keep-it',
      statement,
    }),
  );

const buildHit = (
  start: number,
  end: number,
  ...concepts: readonly string[]
): RuleTerms['terms'][number] => ({
  concepts: new Set(concepts),
  end,
  start,
});

describe('RuleTerms.read', () => {
  it('should read the terms of a rule: each bold term where it lies, the concepts it uses and exempts, and each term to check', () => {
    // Act
    const terms = readTerms(
      `Keep each **rule** short and its **norm** clear; **give up** a **record**, never **gives up** a **snake**, nor a **ghost**, \`**code**\` or \${parameter.width}; each rule file holds it, no test file. Exempt: a **norm** of a **surrender**.`,
    );

    // Assert
    expect(terms).toStrictEqual({
      admitted: [
        {
          concept: 'rule',
          word: 'norm',
        },
        {
          concept: 'surrender',
          word: 'give up',
        },
        {
          concept: 'rule',
          word: 'norm',
        },
      ],
      ambiguous: [
        'record',
      ],
      exempts: new Set([
        'rule',
        'surrender',
      ]),
      nothing: [
        'ghost',
      ],
      outside: [
        'snake',
      ],
      terms: [
        buildHit(10, 18, 'rule'),
        buildHit(33, 41, 'rule'),
        buildHit(49, 60, 'surrender'),
        buildHit(63, 73, 'record-a', 'record-b'),
        buildHit(81, 93, 'surrender'),
        buildHit(96, 105),
        buildHit(113, 122),
        buildHit(207, 215, 'rule'),
        buildHit(221, 234, 'surrender'),
      ],
      unmarked: [
        'rule file',
      ],
      uses: new Set([
        'rule',
        'surrender',
        'record-a',
        'record-b',
      ]),
    });
  });

  it.each<{
    readonly admitted: ReturnType<typeof RuleTerms.read>['admitted'];
    readonly condition: string;
    readonly statement: string;
  }>([
    {
      admitted: [
        {
          concept: 'surrender',
          word: 'give up',
        },
      ],
      condition: 'it writes the phrasal verb as its word',
      statement: 'Never **give up** a rule.',
    },
    {
      admitted: [],
      condition: 'it writes another form of the verb',
      statement: 'Never **gives up** a rule.',
    },
    {
      admitted: [
        {
          concept: 'rule',
          word: 'norm',
        },
      ],
      condition: 'it writes an admitted word of one part as a plural',
      statement: 'Keep the **norms**.',
    },
  ])(
    'should read each admitted word a bold term writes when $condition',
    ({ admitted, statement }) => {
      // Act
      const terms = readTerms(statement);

      // Assert
      expect(terms.admitted).toStrictEqual(admitted);
    },
  );

  it('should read an admitted word of many concepts as the first concept by code point, and the concepts outside the scope in that order', () => {
    // Arrange
    const shared = readBookWords(`
      - { id: zeta, admitted: [canon] }
      - { id: alpha, admitted: [canon] }
      - { id: zeta-snake, chapter: python, preferred: viper }
      - { id: alpha-snake, chapter: python, preferred: viper }
    `);

    // Act
    const { admitted, outside } = readTerms('Keep the **canon** and the **viper**.', shared);

    // Assert
    expect({
      admitted,
      outside,
    }).toStrictEqual({
      admitted: [
        {
          concept: 'alpha',
          word: 'canon',
        },
      ],
      outside: [
        'alpha-snake',
        'zeta-snake',
      ],
    });
  });

  it('should list each unmarked word of many parts once by code point, and no unmarked word of one part', () => {
    // Act
    const terms = readTerms('Each rule file and each rule file give up a law.');

    // Assert
    expect(terms.unmarked).toStrictEqual([
      'give up',
      'rule file',
    ]);
  });

  it('should read no term of a rule that marks none', () => {
    // Act
    const terms = readTerms('Keep it.');

    // Assert
    expect(terms).toStrictEqual(buildRuleTerms());
  });
});

describe('DefinitionTerms.read', () => {
  it.each<{
    readonly condition: string;
    readonly fields: string;
    readonly names: readonly string[];
    readonly nothing: readonly string[];
  }>([
    {
      condition: 'it names other concepts after its own term, and words no concept it sees has',
      fields:
        '{ id: rule, definition: "A **rule** is a **law** about **ghosts**, **norms** and **snakes**." }',
      names: [
        'law',
      ],
      nothing: [
        'ghosts',
        'snakes',
      ],
    },
    {
      condition: 'its first bold term, its own, names nothing',
      fields: '{ id: law, definition: A **statute** is a **law**. }',
      names: [],
      nothing: [],
    },
    {
      condition: 'it is missing',
      fields: '{ id: law }',
      names: [],
      nothing: [],
    },
  ])('should read the terms of a definition when $condition', ({ fields, names, nothing }) => {
    // Act
    const terms = DefinitionTerms.read(words, readConcept(fields));

    // Assert
    expect(terms).toStrictEqual({
      names: new Set(names),
      nothing,
    });
  });
});
