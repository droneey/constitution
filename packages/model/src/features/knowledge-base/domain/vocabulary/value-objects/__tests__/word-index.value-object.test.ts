import { describe, expect, it } from 'bun:test';

import type { SeesConcept } from '../word-index.value-object';
import { WordIndex, WordKind } from '../word-index.value-object';

type FoundWord = ReturnType<typeof WordIndex.findWords>[number];

type IndexedConcept = Parameters<typeof WordIndex.create>[0][number];

const buildIndexed = (
  id: string,
  preferred: string | undefined,
  ...admitted: readonly string[]
): IndexedConcept => ({
  admitted,
  id,
  preferred,
});

const buildEntry = (
  kind: WordKind,
  word: string,
  ...concepts: readonly string[]
): Omit<FoundWord, 'end' | 'start'> => ({
  concepts: new Set(concepts),
  kind,
  word,
});

const checkSeesAll: SeesConcept = () => true;

const checkSeesLawOnly: SeesConcept = (concept) => concept === 'law';

const checkSeesNothing: SeesConcept = () => false;

const sharedConcepts = [
  buildIndexed('rule', 'Rule', 'norm'),
  buildIndexed('law', 'law', 'rule'),
  buildIndexed('canon', 'rule'),
];

const index = WordIndex.create([
  ...sharedConcepts,
  buildIndexed('rule-file', 'rule file'),
  buildIndexed('test-run', 'test run'),
  buildIndexed('surrender', 'surrender', 'give up'),
  buildIndexed('ghost', 'ghost'),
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
            buildEntry(WordKind.Admitted, 'norm', 'rule'),
          ],
        ],
        [
          'rule',
          [
            buildEntry(WordKind.Preferred, 'rule', 'rule', 'canon'),
            buildEntry(WordKind.Admitted, 'rule', 'law'),
          ],
        ],
        [
          'law',
          [
            buildEntry(WordKind.Preferred, 'law', 'law'),
          ],
        ],
      ]),
    );
  });

  it('should open each word with the first letters of its first part, all of a short one', () => {
    // Act
    const { entries } = WordIndex.create([
      buildIndexed('surrender', 'surrender', 'give up'),
      buildIndexed('go-on', 'go on'),
    ]);

    // Assert
    expect(entries.map((entry) => entry.opening)).toStrictEqual([
      'surr',
      'give',
      'go',
    ]);
  });

  it("should put a word's preferred before its admitted, whatever the order of the concepts", () => {
    // Act
    const created = WordIndex.create([
      buildIndexed('law', undefined, 'rule'),
      buildIndexed('canon', 'rule'),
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
      buildIndexed('script', 'x\u{1D49C}\u{1D49C}'),
      buildIndexed('plain', 'abcd'),
      buildIndexed('wide', 'abc\u{1D49C}'),
      buildIndexed('narrow', 'abc\uFF21'),
    ]);

    // Assert
    expect(created.entries.map((entry) => entry.word)).toStrictEqual([
      'abcd',
      'abc\uFF41',
      'abc\u{1D49C}',
      'x\u{1D49C}\u{1D49C}',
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
      condition: 'the word or its singular names concepts of either kind',
      sees: checkSeesAll,
      text: 'Rules',
    },
    {
      concepts: new Set([
        'law',
      ]),
      condition: 'the reader sees only some of them',
      sees: checkSeesLawOnly,
      text: 'rule',
    },
    {
      concepts: new Set(),
      condition: 'the reader sees none of them',
      sees: checkSeesLawOnly,
      text: 'norm',
    },
    {
      concepts: new Set(),
      condition: 'no concept has the word',
      sees: checkSeesAll,
      text: 'spirit',
    },
  ])(
    'should resolve a word to the concepts it names that the reader sees when $condition',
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
        ...buildEntry(WordKind.Preferred, 'rule file', 'rule-file'),
        end: 11,
        start: 2,
      },
      {
        ...buildEntry(WordKind.Preferred, 'rule', 'rule', 'canon'),
        end: 22,
        start: 18,
      },
      {
        ...buildEntry(WordKind.Preferred, 'test run', 'test-run'),
        end: 60,
        start: 52,
      },
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly string[];
    readonly text: string;
  }>([
    {
      condition: 'a lone article follows the plural',
      found: [],
      text: 'Each test runs a suite.',
    },
    {
      condition: 'two spaces and an article follow the plural',
      found: [],
      text: 'Each test runs  the suite.',
    },
    {
      condition: 'an article follows the plural only later',
      found: [
        'test runs',
      ],
      text: 'Two test runs ended the day.',
    },
    {
      condition: 'the word has one part',
      found: [
        'rules',
      ],
      text: 'Who rules the day.',
    },
    {
      condition: 'the word is not plural',
      found: [
        'test run',
      ],
      text: 'A test run each day.',
    },
    {
      condition: 'the word itself ends in s',
      found: [
        'unit tests',
      ],
      text: 'Two unit tests the code.',
    },
  ])(
    'should take a plural of a word of parts before an article for a verb, never the word, when $condition',
    ({ found, text }) => {
      // Arrange
      const read = WordIndex.create([
        buildIndexed('test-run', 'test run'),
        buildIndexed('rule', 'rule'),
        buildIndexed('unit-tests', 'unit tests'),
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
      condition: 'a preferred and an admitted word both match',
      resolved: buildEntry(WordKind.Preferred, 'rule', 'rule', 'canon'),
      sees: checkSeesAll,
      words: 'Rules',
    },
    {
      condition: 'the preferred word names no concept the reader sees',
      resolved: buildEntry(WordKind.Admitted, 'rule', 'law'),
      sees: checkSeesLawOnly,
      words: 'rule',
    },
    {
      condition: 'a form of a word covers the whole term',
      resolved: {
        ...buildEntry(WordKind.Admitted, 'give up', 'surrender'),
        end: 8,
        start: 0,
      },
      sees: checkSeesAll,
      words: 'gives up',
    },
    {
      condition: 'a form of a word opens the term but does not cover it',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'gives up now',
    },
    {
      condition: 'a form of a word closes the term but does not cover it',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'he gives up',
    },
    {
      condition: 'no word matches',
      resolved: undefined,
      sees: checkSeesAll,
      words: 'spirit',
    },
  ])(
    'should resolve a bold term to the word that names it when $condition',
    ({ resolved, sees, words }) => {
      // Act
      const hit = WordIndex.resolveBoldTerm(index, words, sees);

      // Assert
      expect(hit).toStrictEqual(resolved);
    },
  );
});
