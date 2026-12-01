import { describe, expect, it } from 'bun:test';

import {
  createWholePattern,
  createWordPattern,
  listSingularForms,
  normalizeWord,
} from '../word.value-object';

describe('normalizeWord', () => {
  it('should lower a word, trim it and close its runs of space', () => {
    // Act
    const word = normalizeWord('  Rule \n  File ');

    // Assert
    expect(word).toBe('rule file');
  });
});

describe('listSingularForms', () => {
  it.each<{
    readonly condition: string;
    readonly singulars: readonly string[];
    readonly text: string;
  }>([
    {
      condition: 'when it ends in -ies',
      singulars: [
        'libraries',
        'library',
        'librari',
        'librarie',
      ],
      text: 'Libraries',
    },
    {
      condition: "when it ends in 's",
      singulars: [
        "rule's",
        'rule',
        "rule'",
      ],
      text: "Rule's",
    },
    {
      condition: 'when its endings lie inside it, not at its end',
      singulars: [
        "rule's libraries list",
      ],
      text: "Rule's libraries list",
    },
    {
      condition: 'when its ending hides no singular',
      singulars: [
        'code',
      ],
      text: 'code',
    },
  ])(
    'should give the word and every singular its ending may hide $condition',
    ({ singulars, text }) => {
      // Act
      const listed = listSingularForms(text);

      // Assert
      expect(listed).toStrictEqual(singulars);
    },
  );
});

describe('createWordPattern', () => {
  it.each<{
    readonly condition: string;
    readonly matched: readonly string[];
    readonly text: string;
    readonly word: string;
  }>([
    {
      condition: 'when the word is a phrasal verb',
      matched: [
        'give up',
        'gives up',
        'given up',
        'giving up',
      ],
      text: 'To give up, gives up, given up, giving up, gave up and gives-up.',
      word: 'give up',
    },
    {
      condition: 'when its verb ends in a consonant',
      matched: [
        'picks up',
        'picked up',
      ],
      text: 'It picks up and picked up.',
      word: 'pick up',
    },
    {
      condition: 'when its noun ends in -y',
      matched: [
        'policy',
        'Policies',
      ],
      text: 'A policy; Policies; a sub-policy.',
      word: 'policy',
    },
    {
      condition: 'when the word has two parts',
      matched: [
        'rule files',
      ],
      text: 'The rule files, never the ruled files.',
      word: 'rule file',
    },
    {
      condition: 'when its verb ends in a digit',
      matched: [],
      text: 'It c3s up.',
      word: 'c3 up',
    },
    {
      condition: 'when its verb starts with a digit',
      matched: [],
      text: 'It 3cs up.',
      word: '3c up',
    },
    {
      condition: 'when its second part is no particle',
      matched: [],
      text: 'The ruled file.',
      word: 'rule file',
    },
    {
      condition: 'when a phrasal verb opens it',
      matched: [],
      text: 'Giving up now.',
      word: 'give up now',
    },
    {
      condition: 'when a phrasal verb closes it',
      matched: [],
      text: 'To rule giving up.',
      word: 'rule give up',
    },
    {
      condition: 'when its noun ends in -y and holds another y',
      matched: [
        'Type policies',
      ],
      text: 'Type policies.',
      word: 'type policy',
    },
    {
      condition: 'when its particle is out',
      matched: [
        'turned out',
      ],
      text: 'It turned out.',
      word: 'turn out',
    },
    {
      condition: 'when its particle is off',
      matched: [
        'turned off',
      ],
      text: 'It turned off.',
      word: 'turn off',
    },
    {
      condition: 'when its particle is down',
      matched: [
        'turned down',
      ],
      text: 'It turned down.',
      word: 'turn down',
    },
    {
      condition: 'when its particle is back',
      matched: [
        'turned back',
      ],
      text: 'It turned back.',
      word: 'turn back',
    },
    {
      condition: 'when its particle is over',
      matched: [
        'turned over',
      ],
      text: 'It turned over.',
      word: 'turn over',
    },
    {
      condition: 'when its particle is away',
      matched: [
        'turned away',
      ],
      text: 'It turned away.',
      word: 'turn away',
    },
  ])('should find every form of the word in a text $condition', ({ matched, text, word }) => {
    // Act
    const found: readonly string[] = [
      ...text.matchAll(createWordPattern(word)),
    ].map((match) => match[0]);

    // Assert
    expect(found).toStrictEqual(matched);
  });
});

describe('createWholePattern', () => {
  it.each<{
    readonly condition: string;
    readonly isFound: boolean;
    readonly text: string;
  }>([
    {
      condition: 'when the text writes them in another case and spacing',
      isFound: true,
      text: 'Each Rule   File holds one rule.',
    },
    {
      condition: 'when a hyphen joins them',
      isFound: false,
      text: 'Each rule-file holds one rule.',
    },
    {
      condition: 'when the last is plural',
      isFound: false,
      text: 'Each rule files holds one rule.',
    },
  ])('should find the whole words in a text: $isFound $condition', ({ isFound, text }) => {
    // Act
    const found = createWholePattern(' Rule  file ').test(text);

    // Assert
    expect(found).toBe(isFound);
  });
});
