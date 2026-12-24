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
      condition: 'it ends in -ies',
      singulars: [
        'libraries',
        'library',
        'librari',
        'librarie',
      ],
      text: 'Libraries',
    },
    {
      condition: "it ends in 's",
      singulars: [
        "rule's",
        'rule',
        "rule'",
      ],
      text: "Rule's",
    },
    {
      condition: 'its endings lie inside it, not at its end',
      singulars: [
        "rule's libraries list",
      ],
      text: "Rule's libraries list",
    },
    {
      condition: 'its ending hides no singular',
      singulars: [
        'code',
      ],
      text: 'code',
    },
  ])(
    'should give the word and every singular its ending may hide when $condition',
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
      condition: 'the word is a phrasal verb',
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
      condition: 'its verb ends in a consonant',
      matched: [
        'picks up',
        'picked up',
      ],
      text: 'It picks up and picked up.',
      word: 'pick up',
    },
    {
      condition: 'its noun ends in -y',
      matched: [
        'policy',
        'Policies',
      ],
      text: 'A policy; Policies; a sub-policy.',
      word: 'policy',
    },
    {
      condition: 'the word has two parts',
      matched: [
        'rule files',
      ],
      text: 'The rule files, never the ruled files.',
      word: 'rule file',
    },
    {
      condition: 'its verb ends in a digit',
      matched: [],
      text: 'It c3s up.',
      word: 'c3 up',
    },
    {
      condition: 'its verb starts with a digit',
      matched: [],
      text: 'It 3cs up.',
      word: '3c up',
    },
    {
      condition: 'its second part is no particle',
      matched: [],
      text: 'The ruled file.',
      word: 'rule file',
    },
    {
      condition: 'a phrasal verb opens it',
      matched: [],
      text: 'Giving up now.',
      word: 'give up now',
    },
    {
      condition: 'a phrasal verb closes it',
      matched: [],
      text: 'To rule giving up.',
      word: 'rule give up',
    },
    {
      condition: 'its noun ends in -y and holds another y',
      matched: [
        'Type policies',
      ],
      text: 'Type policies.',
      word: 'type policy',
    },
  ])('should find every form of the word in a text when $condition', ({ matched, text, word }) => {
    // Act
    const found: readonly string[] = [
      ...text.matchAll(createWordPattern(word)),
    ].map((match) => match[0]);

    // Assert
    expect(found).toStrictEqual(matched);
  });

  it.each([
    'out',
    'off',
    'down',
    'back',
    'over',
    'away',
  ])('should find a phrasal verb of the particle %s in the past', (particle) => {
    // Act
    const isFound = createWordPattern(`turn ${particle}`).test(`It turned ${particle}.`);

    // Assert
    expect(isFound).toBe(true);
  });
});

describe('createWholePattern', () => {
  it.each<{
    readonly condition: string;
    readonly isFound: boolean;
    readonly text: string;
  }>([
    {
      condition: 'the text writes them in another case and spacing',
      isFound: true,
      text: 'Each Rule   File holds one rule.',
    },
    {
      condition: 'a hyphen joins them',
      isFound: false,
      text: 'Each rule-file holds one rule.',
    },
    {
      condition: 'the last is plural',
      isFound: false,
      text: 'Each rule files holds one rule.',
    },
  ])('should find the whole words in a text: $isFound when $condition', ({ isFound, text }) => {
    // Act
    const found = createWholePattern(' Rule  file ').test(text);

    // Assert
    expect(found).toBe(isFound);
  });
});
