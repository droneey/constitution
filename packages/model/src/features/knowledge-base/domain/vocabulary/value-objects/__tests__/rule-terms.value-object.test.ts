import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../document/value-objects';
import { DefinitionTerms, RuleTerms } from '../rule-terms.value-object';
import { buildBookWords, buildConceptRecord, buildRule } from './vocabulary.fixtures';

const ruleConcept = buildConceptRecord({
  admitted: [
    'norm',
  ],
  definition: 'A **rule** is a **law** about **ghosts**, **norms** and **snakes**.',
  id: 'rule',
  preferred: 'rule',
});

const words = buildBookWords([
  ruleConcept,
  buildConceptRecord({
    id: 'law',
    preferred: 'law',
  }),
  buildConceptRecord({
    id: 'record-a',
    preferred: 'record',
  }),
  buildConceptRecord({
    id: 'record-b',
    preferred: 'record',
  }),
  buildConceptRecord({
    id: 'rule-file',
    preferred: 'rule file',
  }),
  buildConceptRecord({
    admitted: [
      'give up',
    ],
    id: 'surrender',
    preferred: 'surrender',
  }),
  buildConceptRecord({
    chapter: 'python',
    id: 'snake',
    preferred: 'snake',
  }),
  buildConceptRecord({
    chapter: 'python',
    id: 'test-file',
    preferred: 'test file',
  }),
]);

describe('RuleTerms.read', () => {
  it('should read the terms of a rule: each bold term where it lies, the concepts it uses and exempts, and each term to check', () => {
    // Arrange
    const rule = buildRule({
      id: 'keep-rules-short',
      statement: `Keep each **rule** short and its **norm** clear; **give up** a **record**, never **gives up** a **snake**, nor a **ghost**, \`**code**\` or ${writeVariable('parameter.width')}; each rule file holds it, no test file. Exempt: a **norm** of a **surrender**.`,
    });

    // Act
    const terms = RuleTerms.read(words, rule);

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
        {
          concepts: new Set([
            'rule',
          ]),
          end: 18,
          start: 10,
        },
        {
          concepts: new Set([
            'rule',
          ]),
          end: 41,
          start: 33,
        },
        {
          concepts: new Set([
            'surrender',
          ]),
          end: 60,
          start: 49,
        },
        {
          concepts: new Set([
            'record-a',
            'record-b',
          ]),
          end: 73,
          start: 63,
        },
        {
          concepts: new Set([
            'surrender',
          ]),
          end: 93,
          start: 81,
        },
        {
          concepts: new Set(),
          end: 105,
          start: 96,
        },
        {
          concepts: new Set(),
          end: 122,
          start: 113,
        },
        {
          concepts: new Set([
            'rule',
          ]),
          end: 215,
          start: 207,
        },
        {
          concepts: new Set([
            'surrender',
          ]),
          end: 234,
          start: 221,
        },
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
      condition: 'when it writes the phrasal verb as its word',
      statement: 'Never **give up** a rule.',
    },
    {
      admitted: [],
      condition: 'when it writes another form of the verb',
      statement: 'Never **gives up** a rule.',
    },
    {
      admitted: [
        {
          concept: 'rule',
          word: 'norm',
        },
      ],
      condition: 'when it writes an admitted word of one part as a plural',
      statement: 'Keep the **norms**.',
    },
  ])('should read each admitted word a bold term writes $condition', ({ admitted, statement }) => {
    // Act
    const terms = RuleTerms.read(
      words,
      buildRule({
        id: 'keep-it',
        statement,
      }),
    );

    // Assert
    expect(terms.admitted).toStrictEqual(admitted);
  });

  it('should read an admitted word of many concepts as the first concept by code point, and the concepts outside the scope in that order', () => {
    // Arrange
    const shared = buildBookWords([
      buildConceptRecord({
        admitted: [
          'canon',
        ],
        id: 'zeta',
        preferred: 'zeta',
      }),
      buildConceptRecord({
        admitted: [
          'canon',
        ],
        id: 'alpha',
        preferred: 'alpha',
      }),
      buildConceptRecord({
        chapter: 'python',
        id: 'zeta-snake',
        preferred: 'viper',
      }),
      buildConceptRecord({
        chapter: 'python',
        id: 'alpha-snake',
        preferred: 'viper',
      }),
    ]);

    // Act
    const terms = RuleTerms.read(
      shared,
      buildRule({
        id: 'keep-it',
        statement: 'Keep the **canon** and the **viper**.',
      }),
    );

    // Assert
    expect({
      admitted: terms.admitted,
      outside: terms.outside,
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
    const terms = RuleTerms.read(
      words,
      buildRule({
        id: 'keep-it',
        statement: 'Each rule file and each rule file give up a law.',
      }),
    );

    // Assert
    expect(terms.unmarked).toStrictEqual([
      'give up',
      'rule file',
    ]);
  });

  it('should read no term of a rule that marks none', () => {
    // Arrange
    const rule = buildRule({
      id: 'keep-it',
      statement: 'Keep it.',
    });

    // Act
    const terms = RuleTerms.read(words, rule);

    // Assert
    expect(terms).toStrictEqual({
      admitted: [],
      ambiguous: [],
      exempts: new Set(),
      nothing: [],
      outside: [],
      terms: [],
      unmarked: [],
      uses: new Set(),
    });
  });
});

describe('DefinitionTerms.read', () => {
  it('should read the other concepts a definition names after its own term, and each term that names none it sees', () => {
    // Act
    const terms = DefinitionTerms.read(words, ruleConcept);

    // Assert
    expect(terms).toStrictEqual({
      names: new Set([
        'law',
      ]),
      nothing: [
        'ghosts',
        'snakes',
      ],
    });
  });

  it("should skip a definition's first bold term, its own, even where it names nothing", () => {
    // Arrange
    const concept = buildConceptRecord({
      definition: 'A **statute** is a **law**.',
      id: 'law',
      preferred: 'law',
    });

    // Act
    const terms = DefinitionTerms.read(words, concept);

    // Assert
    expect(terms).toStrictEqual({
      names: new Set(),
      nothing: [],
    });
  });

  it('should read no term of a concept with no definition', () => {
    // Arrange
    const concept = buildConceptRecord({
      id: 'law',
      preferred: 'law',
    });

    // Act
    const terms = DefinitionTerms.read(words, concept);

    // Assert
    expect(terms).toStrictEqual({
      names: new Set(),
      nothing: [],
    });
  });
});
