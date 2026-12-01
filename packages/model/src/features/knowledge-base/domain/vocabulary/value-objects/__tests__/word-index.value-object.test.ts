import { describe, expect, it } from 'bun:test';

import type { SeesConcept } from '../word-index.value-object';
import { WordIndex, WordKind } from '../word-index.value-object';

type FoundWord = ReturnType<typeof WordIndex.findWords>[number];

const checkSeesAll: SeesConcept = () => true;

const checkSeesLawOnly: SeesConcept = (concept) => concept === 'law';

const checkSeesNothing: SeesConcept = () => false;

const sharedConcepts = [
  {
    admitted: [
      'norm',
    ],
    id: 'rule',
    preferred: 'Rule',
  },
  {
    admitted: [
      'rule',
    ],
    id: 'law',
    preferred: 'law',
  },
  {
    admitted: [],
    id: 'canon',
    preferred: 'rule',
  },
];

const index = WordIndex.create([
  ...sharedConcepts,
  {
    admitted: [],
    id: 'rule-file',
    preferred: 'rule file',
  },
  {
    admitted: [],
    id: 'test-run',
    preferred: 'test run',
  },
  {
    admitted: [
      'give up',
    ],
    id: 'surrender',
    preferred: 'surrender',
  },
  {
    admitted: [],
    id: 'ghost',
    preferred: 'ghost',
  },
]);

describe('WordIndex.create', () => {
  it("should merge the concepts that share a word of a kind, the longest word first, a word's preferred before its admitted", () => {
    // Act
    const created = WordIndex.create(sharedConcepts);

    // Assert
    expect(created.byWord).toStrictEqual(
      new Map([
        [
          'norm',
          [
            {
              concepts: new Set([
                'rule',
              ]),
              kind: WordKind.Admitted,
              word: 'norm',
            },
          ],
        ],
        [
          'rule',
          [
            {
              concepts: new Set([
                'rule',
                'canon',
              ]),
              kind: WordKind.Preferred,
              word: 'rule',
            },
            {
              concepts: new Set([
                'law',
              ]),
              kind: WordKind.Admitted,
              word: 'rule',
            },
          ],
        ],
        [
          'law',
          [
            {
              concepts: new Set([
                'law',
              ]),
              kind: WordKind.Preferred,
              word: 'law',
            },
          ],
        ],
      ]),
    );
  });

  it('should open each word with the first letters of its first part', () => {
    // Act
    const openings = index.entries.map((entry) => [
      entry.word,
      entry.opening,
    ]);

    // Assert
    expect(openings).toStrictEqual([
      [
        'rule file',
        'rule',
      ],
      [
        'surrender',
        'surr',
      ],
      [
        'test run',
        'test',
      ],
      [
        'give up',
        'give',
      ],
      [
        'ghost',
        'ghos',
      ],
      [
        'norm',
        'norm',
      ],
      [
        'rule',
        'rule',
      ],
      [
        'rule',
        'rule',
      ],
      [
        'law',
        'law',
      ],
    ]);
  });

  it('should open a word whose first part is short with that part alone', () => {
    // Act
    const created = WordIndex.create([
      {
        admitted: [],
        id: 'go-on',
        preferred: 'go on',
      },
    ]);

    // Assert
    expect(created.entries.map((entry) => entry.opening)).toStrictEqual([
      'go',
    ]);
  });

  it("should put a word's preferred before its admitted, whatever the order of the concepts", () => {
    // Act
    const created = WordIndex.create([
      {
        admitted: [
          'rule',
        ],
        id: 'law',
        preferred: undefined,
      },
      {
        admitted: [],
        id: 'canon',
        preferred: 'rule',
      },
    ]);

    // Assert
    expect(created.entries.map((entry) => entry.kind)).toStrictEqual([
      WordKind.Preferred,
      WordKind.Admitted,
    ]);
  });

  it('should order words by their count of characters, then by code point, never by UTF-16 units', () => {
    // Act
    const created = WordIndex.create([
      {
        admitted: [],
        id: 'script',
        preferred: 'x\u{1D49C}\u{1D49C}',
      },
      {
        admitted: [],
        id: 'plain',
        preferred: 'abcd',
      },
      {
        admitted: [],
        id: 'wide',
        preferred: 'abc\u{1D49C}',
      },
      {
        admitted: [],
        id: 'narrow',
        preferred: 'abc\uFF21',
      },
    ]);

    // Assert
    expect(created.entries.map((entry) => entry.word)).toStrictEqual([
      'abcd',
      'abc\uFF41',
      'abc\u{1D49C}',
      'x\u{1D49C}\u{1D49C}',
    ]);
  });

  it('should index only the admitted words of a concept that prefers none', () => {
    // Act
    const created = WordIndex.create([
      {
        admitted: [
          'norm',
        ],
        id: 'rule',
        preferred: undefined,
      },
    ]);

    // Assert
    expect([
      ...created.byWord.keys(),
    ]).toStrictEqual([
      'norm',
    ]);
  });
});

describe('WordIndex.resolveWord', () => {
  it.each<{
    readonly concepts: ReadonlySet<string>;
    readonly condition: string;
    readonly sees: SeesConcept;
    readonly text: string;
  }>([
    {
      concepts: new Set([
        'rule',
        'canon',
        'law',
      ]),
      condition: 'when the word or its singular names concepts of either kind',
      sees: checkSeesAll,
      text: 'Rules',
    },
    {
      concepts: new Set([
        'law',
      ]),
      condition: 'when the reader sees only some of them',
      sees: checkSeesLawOnly,
      text: 'rule',
    },
    {
      concepts: new Set(),
      condition: 'when the reader sees none of them',
      sees: checkSeesLawOnly,
      text: 'norm',
    },
    {
      concepts: new Set(),
      condition: 'when no concept has the word',
      sees: checkSeesAll,
      text: 'spirit',
    },
  ])(
    'should resolve a word to the concepts it names that the reader sees $condition',
    ({ concepts, sees, text }) => {
      // Act
      const resolved = WordIndex.resolveWord(index, text, sees);

      // Assert
      expect(resolved).toStrictEqual(concepts);
    },
  );
});

describe('WordIndex.findWords', () => {
  it('should find each word once, the longest first, and no verb that reads as a plural', () => {
    // Act
    const found = WordIndex.findWords(
      index,
      'A rule file and a rule; a test runs the suite, each test run ends.',
      checkSeesAll,
    );

    // Assert
    expect(found).toStrictEqual([
      {
        concepts: new Set([
          'rule-file',
        ]),
        end: 11,
        kind: WordKind.Preferred,
        start: 2,
        word: 'rule file',
      },
      {
        concepts: new Set([
          'rule',
          'canon',
        ]),
        end: 22,
        kind: WordKind.Preferred,
        start: 18,
        word: 'rule',
      },
      {
        concepts: new Set([
          'test-run',
        ]),
        end: 60,
        kind: WordKind.Preferred,
        start: 52,
        word: 'test run',
      },
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly string[];
    readonly text: string;
  }>([
    {
      condition: 'when a lone article follows the plural',
      found: [],
      text: 'Each test runs a suite.',
    },
    {
      condition: 'when two spaces and an article follow the plural',
      found: [],
      text: 'Each test runs  the suite.',
    },
    {
      condition: 'when an article follows the plural only later',
      found: [
        'test runs',
      ],
      text: 'Two test runs ended the day.',
    },
    {
      condition: 'when the word has one part',
      found: [
        'rules',
      ],
      text: 'Who rules the day.',
    },
    {
      condition: 'when the word is not plural',
      found: [
        'test run',
      ],
      text: 'A test run each day.',
    },
    {
      condition: 'when the word itself ends in s',
      found: [
        'unit tests',
      ],
      text: 'Two unit tests the code.',
    },
  ])(
    'should take a plural of a word of parts before an article for a verb, never the word, $condition',
    ({ found, text }) => {
      // Arrange
      const read = WordIndex.create([
        {
          admitted: [],
          id: 'test-run',
          preferred: 'test run',
        },
        {
          admitted: [],
          id: 'rule',
          preferred: 'rule',
        },
        {
          admitted: [],
          id: 'unit-tests',
          preferred: 'unit tests',
        },
      ]);

      // Act
      const spans: readonly string[] = WordIndex.findWords(read, text, checkSeesAll).map((word) =>
        text.slice(word.start, word.end),
      );

      // Assert
      expect(spans).toStrictEqual(found);
    },
  );

  it('should find no word of a concept the reader does not see', () => {
    // Act
    const found = WordIndex.findWords(index, 'One rule file.', checkSeesNothing);

    // Assert
    expect(found).toStrictEqual([]);
  });
});

describe('WordIndex.resolveBoldTerm', () => {
  it.each<{
    readonly condition: string;
    readonly resolved: FoundWord | ReturnType<typeof WordIndex.resolveBoldTerm>;
    readonly sees: SeesConcept;
    readonly words: string;
  }>([
    {
      condition: 'when a preferred and an admitted word both match',
      resolved: {
        concepts: new Set([
          'rule',
          'canon',
        ]),
        kind: WordKind.Preferred,
        word: 'rule',
      },
      sees: checkSeesAll,
      words: 'Rules',
    },
    {
      condition: 'when the preferred word names no concept the reader sees',
      resolved: {
        concepts: new Set([
          'law',
        ]),
        kind: WordKind.Admitted,
        word: 'rule',
      },
      sees: checkSeesLawOnly,
      words: 'rule',
    },
    {
      condition: 'when a form of a word covers the whole term',
      resolved: {
        concepts: new Set([
          'surrender',
        ]),
        end: 8,
        kind: WordKind.Admitted,
        start: 0,
        word: 'give up',
      },
      sees: checkSeesAll,
      words: 'gives up',
    },
    {
      condition: 'when a form of a word opens the term but does not cover it',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'gives up now',
    },
    {
      condition: 'when a form of a word closes the term but does not cover it',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'he gives up',
    },
    {
      condition: 'when no word matches',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'spirit',
    },
  ])(
    'should resolve a bold term to the word that names it $condition',
    ({ resolved, sees, words }) => {
      // Act
      const hit = WordIndex.resolveBoldTerm(index, words, sees);

      // Assert
      expect(hit).toStrictEqual(resolved);
    },
  );
});
