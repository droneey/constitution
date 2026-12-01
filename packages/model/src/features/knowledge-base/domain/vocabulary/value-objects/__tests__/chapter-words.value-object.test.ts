import { describe, expect, it } from 'bun:test';

import { ChapterWords } from '../chapter-words.value-object';
import { WordIndex } from '../word-index.value-object';
import { buildRule } from './vocabulary.fixtures';

const chapters = [
  'typescript',
  'web-http',
  'rest',
  'rule',
  'python',
];

const source = {
  index: WordIndex.create([
    {
      admitted: [],
      id: 'rule',
      preferred: 'rule',
    },
  ]),
  rules: [
    buildRule({
      id: 'keep-layers-apart',
      statement: 'Keep the rest of the web http layer apart. Use `python` here.',
      why: 'A rule holds.',
    }),
  ],
};

const words = ChapterWords.create(chapters, source);

describe('ChapterWords.create', () => {
  it("should hold the chapters the rules' prose writes as words of English", () => {
    // Act
    const created = ChapterWords.create(chapters, source);

    // Assert
    expect(created.english).toStrictEqual(
      new Set([
        'web-http',
        'rest',
        'rule',
      ]),
    );
  });

  it('should hold a chapter written as English across the end of one rule and the start of the next as no word', () => {
    // Act
    const created = ChapterWords.create(chapters, {
      index: source.index,
      rules: [
        buildRule({
          id: 'read-on',
          statement: 'Keep it.',
          why: 'Read on',
        }),
        buildRule({
          id: 'keep-it',
          statement: 'rest here.',
          why: 'It holds.',
        }),
      ],
    });

    // Assert
    expect(created.english).toStrictEqual(
      new Set([
        'rest',
      ]),
    );
  });

  it('should give a pattern to each chapter whose name is no word of the vocabulary', () => {
    // Act
    const created = ChapterWords.create(chapters, source);

    // Assert
    expect([
      ...created.patterns.keys(),
    ]).toStrictEqual([
      'typescript',
      'web-http',
      'rest',
      'python',
    ]);
  });
});

describe('ChapterWords.listMentionedChapters', () => {
  it('should list each chapter the prose mentions, none a code span alone holds', () => {
    // Act
    const mentioned = ChapterWords.listMentionedChapters(
      words,
      'Use TypeScript and Web  HTTP, not `python`; the rest.',
    );

    // Assert
    expect(mentioned).toStrictEqual([
      'typescript',
      'web-http',
      'rest',
    ]);
  });
});

describe('ChapterWords.checkNamesChapter', () => {
  it.each<{
    readonly chapter: string;
    readonly condition: string;
    readonly isNamed: boolean;
    readonly text: string;
  }>([
    {
      chapter: 'python',
      condition: 'when a code span spells it',
      isNamed: true,
      text: 'Use `Python` here.',
    },
    {
      chapter: 'typescript',
      condition: 'when it is written in lower case',
      isNamed: false,
      text: 'Use typescript here.',
    },
    {
      chapter: 'typescript',
      condition: 'when a capital letter opens it inside a sentence',
      isNamed: true,
      text: 'Use TypeScript here.',
    },
    {
      chapter: 'typescript',
      condition: 'when a capitalized word follows it, as in a longer name',
      isNamed: false,
      text: 'In TypeScript Native apps.',
    },
    {
      chapter: 'rest',
      condition: 'when a capital letter opens a sentence with a chapter written as English',
      isNamed: false,
      text: 'The rest. Rest is kept.',
    },
    {
      chapter: 'typescript',
      condition: 'when a capital letter opens a sentence with a chapter never written as English',
      isNamed: true,
      text: 'TypeScript is kept.',
    },
    {
      chapter: 'rest',
      condition: 'when a capitalized word inside the sentence comes before it',
      isNamed: false,
      text: 'Read Big Rest now.',
    },
    {
      chapter: 'web-http',
      condition: 'when a sentence opens with a word before it',
      isNamed: true,
      text: 'Read Web HTTP now.',
    },
    {
      chapter: 'typescript',
      condition: 'when only a code span of another word and lower case write it',
      isNamed: false,
      text: 'Use `ruby` and typescript here.',
    },
    {
      chapter: 'rest',
      condition: 'when a capital letter opens the text with a chapter written as English',
      isNamed: false,
      text: 'Rest is kept.',
    },
    {
      chapter: 'rest',
      condition: 'when a capitalized word two spaces before it comes inside the sentence',
      isNamed: false,
      text: 'Read Big  Rest now.',
    },
    {
      chapter: 'rest',
      condition: 'when the word before it opens in lower case',
      isNamed: true,
      text: 'Read iOS Rest now.',
    },
    {
      chapter: 'typescript',
      condition: 'when a capitalized word follows it two spaces on',
      isNamed: false,
      text: 'In TypeScript  Native apps.',
    },
    {
      chapter: 'typescript',
      condition: 'when a capitalized word follows it past a comma',
      isNamed: true,
      text: 'Use TypeScript, Native too.',
    },
    {
      chapter: 'typescript',
      condition: 'when only a bold term writes it',
      isNamed: false,
      text: 'Use **TypeScript** here.',
    },
  ])('should hold the chapter named: $isNamed $condition', ({ chapter, isNamed, text }) => {
    // Act
    const named = ChapterWords.checkNamesChapter(words, {
      chapter,
      text,
    });

    // Assert
    expect(named).toBe(isNamed);
  });
});
