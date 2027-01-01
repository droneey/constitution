import { describe, expect, it } from 'bun:test';

import { ChapterWords } from '../chapter-words.value-object';
import { buildRule, readBookWords } from './vocabulary.fixtures';

const chapters = [
  'typescript',
  'web-http',
  'rest',
  'rule',
  'python',
];

const source = {
  index: readBookWords('[{ id: rule, preferred: rule }]').index,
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
  it("should hold the chapters the rules' prose writes as words of English, and give a pattern to each that is no word of the vocabulary", () => {
    // Act
    const { english, patterns } = ChapterWords.create(chapters, source);

    // Assert
    expect({
      english: [
        ...english,
      ],
      patterns: [
        ...patterns.keys(),
      ],
    }).toStrictEqual({
      english: [
        'web-http',
        'rest',
        'rule',
      ],
      patterns: [
        'typescript',
        'web-http',
        'rest',
        'python',
      ],
    });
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
      condition: 'a code span spells it',
      isNamed: true,
      text: 'Use `Python` here.',
    },
    {
      chapter: 'web-http',
      condition: 'a code span holds its id',
      isNamed: true,
      text: 'Use `web-http` here.',
    },
    {
      chapter: 'web-http',
      condition: 'a line breaks between its words',
      isNamed: true,
      text: 'Read of the Web\nHTTP now.',
    },
    {
      chapter: 'typescript',
      condition: 'it is written in lower case',
      isNamed: false,
      text: 'Use typescript here.',
    },
    {
      chapter: 'typescript',
      condition: 'a capital letter opens it inside a sentence',
      isNamed: true,
      text: 'Use TypeScript here.',
    },
    {
      chapter: 'typescript',
      condition: 'a capitalized word follows it, as in a longer name',
      isNamed: false,
      text: 'In TypeScript Native apps.',
    },
    {
      chapter: 'rest',
      condition: 'a capital letter opens a sentence with a chapter written as English',
      isNamed: false,
      text: 'The rest. Rest is kept.',
    },
    {
      chapter: 'typescript',
      condition: 'a capital letter opens a sentence with a chapter never written as English',
      isNamed: true,
      text: 'TypeScript is kept.',
    },
    {
      chapter: 'rest',
      condition: 'a capitalized word inside the sentence comes before it',
      isNamed: false,
      text: 'Read Big Rest now.',
    },
    {
      chapter: 'web-http',
      condition: 'a sentence opens with a word before it',
      isNamed: true,
      text: 'Read Web HTTP now.',
    },
    {
      chapter: 'typescript',
      condition: 'only a code span of another word and lower case write it',
      isNamed: false,
      text: 'Use `ruby` and typescript here.',
    },
    {
      chapter: 'rest',
      condition: 'a capital letter opens the text with a chapter written as English',
      isNamed: false,
      text: 'Rest is kept.',
    },
    {
      chapter: 'rest',
      condition: 'a capitalized word two spaces before it comes inside the sentence',
      isNamed: false,
      text: 'Read Big  Rest now.',
    },
    {
      chapter: 'rest',
      condition: 'the word before it opens in lower case',
      isNamed: true,
      text: 'Read iOS Rest now.',
    },
    {
      chapter: 'typescript',
      condition: 'a capitalized word follows it two spaces on',
      isNamed: false,
      text: 'In TypeScript  Native apps.',
    },
    {
      chapter: 'typescript',
      condition: 'a capitalized word follows it past a comma',
      isNamed: true,
      text: 'Use TypeScript, Native too.',
    },
    {
      chapter: 'typescript',
      condition: 'only a bold term writes it',
      isNamed: false,
      text: 'Use **TypeScript** here.',
    },
  ])('should hold the chapter named: $isNamed when $condition', ({ chapter, isNamed, text }) => {
    // Act
    const named = ChapterWords.checkNamesChapter(words, {
      chapter,
      text,
    });

    // Assert
    expect(named).toBe(isNamed);
  });
});
