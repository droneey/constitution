import { describe, expect, it } from 'bun:test';

import { Layer } from '../../../chapter/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { joinRequiredBooks } from '../join-books.value-object';
import { appBook, baseBook, extraBook, kitBook, looseBook, ownBook } from './join-books.fixtures';

const library = [
  baseBook,
  extraBook,
  looseBook,
  ownBook,
];

describe('joinRequiredBooks', () => {
  it('should find each requirement of the own book that names no book or slice, once, and each chapter the books write otherwise', () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.findings).toStrictEqual([
      {
        code: FindingCode.NamesNothing,
        detail: [
          'book',
          'requires',
          'base/_nope',
        ],
        family: LawFamily.Dependencies,
        subject: 'std',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'book',
          'requires',
          'ghost',
        ],
        family: LawFamily.Dependencies,
        subject: 'std',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'book',
          'requires',
          'std',
        ],
        family: LawFamily.Dependencies,
        subject: 'std',
      },
      {
        code: FindingCode.ChapterDiffers,
        detail: [
          'std',
          'base',
        ],
        family: LawFamily.Books,
        subject: 'react',
      },
    ]);
  });

  it('should hold each requirement of the own book that names no book or slice as data', () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.missing).toStrictEqual([
      {
        book: bookIdOf('base'),
        slice: '_nope',
      },
      {
        book: bookIdOf('ghost'),
        slice: undefined,
      },
      {
        book: bookIdOf('std'),
        slice: undefined,
      },
    ]);
  });

  it('should hold each book a reached requirement names that the library lacks, once, though not a lacking slice', () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.absent).toStrictEqual([
      bookIdOf('ghost'),
      bookIdOf('std'),
      bookIdOf('gone'),
    ]);
  });

  it("should keep an own chapter's sets, gain a required one's requirements and add a chapter only a required book holds", () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.read.chapters).toStrictEqual([
      {
        id: ChapterId.of('core'),
        layer: Layer.Core,
        parent: undefined,
        requires: [],
        sets: new Map([
          [
            'width',
            {
              holdsIn: [],
              value: 4,
            },
          ],
        ]),
      },
      {
        id: ChapterId.of('react'),
        layer: Layer.Implementations,
        parent: undefined,
        requires: [
          ChapterId.of('python'),
        ],
        sets: new Map(),
      },
      {
        id: ChapterId.of('python'),
        layer: Layer.Languages,
        parent: undefined,
        requires: [],
        sets: new Map(),
      },
    ]);
  });

  it('should hold a chapter only a required book holds as context', () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.read.context.chapters).toStrictEqual(
      new Set([
        ChapterId.of('python'),
      ]),
    );
  });

  it('should hold the books required, directly and through each other, as context', () => {
    // Act
    const joined = joinRequiredBooks(ownBook, library);

    // Assert
    expect(joined.read.context.books.map((book) => book.id)).toStrictEqual([
      bookIdOf('base'),
      bookIdOf('extra'),
    ]);
  });

  it("should add the required books' records, qualified by their books", () => {
    // Act
    const { read } = joinRequiredBooks(ownBook, library);

    // Assert
    expect([
      read.concepts.map((concept) => concept.id),
      read.factTypes.map((factType) => factType.id),
      read.markers.map((marker) => marker.id),
      read.parameters.map((parameter) => parameter.id),
      read.context.rules.map((rule) => rule.id),
    ]).toStrictEqual([
      [
        'base/code',
        'base/module',
      ],
      [
        'base/code-calls-code',
      ],
      [
        'base/code.glob',
        'base/code.regex',
        'base/code.tree',
        'base/code.event',
        'base/code.none',
      ],
      [
        'base/width',
      ],
      [
        'base/keep-it',
        'base/say-it',
      ],
    ]);
  });

  it("should hold each required chapter's settings, their parameters and concepts qualified by the book", () => {
    // Act
    const { read } = joinRequiredBooks(ownBook, library);

    // Assert
    expect(read.context.settings).toStrictEqual([
      {
        book: bookIdOf('base'),
        chapter: {
          id: ChapterId.of('core'),
          layer: Layer.Core,
          parent: undefined,
          requires: [],
          sets: new Map([
            [
              'base/width',
              {
                holdsIn: [
                  'base/code',
                ],
                value: 3,
              },
            ],
          ]),
        },
      },
      {
        book: bookIdOf('base'),
        chapter: {
          id: ChapterId.of('python'),
          layer: Layer.Languages,
          parent: undefined,
          requires: [],
          sets: new Map(),
        },
      },
      {
        book: bookIdOf('base'),
        chapter: {
          id: ChapterId.of('react'),
          layer: Layer.Platforms,
          parent: undefined,
          requires: [
            ChapterId.of('python'),
          ],
          sets: new Map(),
        },
      },
      {
        book: bookIdOf('extra'),
        chapter: {
          id: ChapterId.of('python'),
          layer: Layer.Capabilities,
          parent: undefined,
          requires: [],
          sets: new Map(),
        },
      },
      {
        book: bookIdOf('extra'),
        chapter: {
          id: ChapterId.of('core'),
          layer: Layer.Core,
          parent: undefined,
          requires: [],
          sets: new Map(),
        },
      },
    ]);
  });

  it("should add a required book's chapters in the order of their ids", () => {
    // Act
    const joined = joinRequiredBooks(appBook, [
      kitBook,
    ]);

    // Assert
    expect(joined.read.chapters.map((chapter) => chapter.id)).toStrictEqual([
      ChapterId.of('core'),
      ChapterId.of('next'),
      ChapterId.of('go'),
      ChapterId.of('react'),
      ChapterId.of('web'),
    ]);
  });

  it('should find a chapter a required book nests under another parent', () => {
    // Act
    const joined = joinRequiredBooks(appBook, [
      kitBook,
    ]);

    // Assert
    expect(joined.findings).toStrictEqual([
      {
        code: FindingCode.ChapterDiffers,
        detail: [
          'app',
          'kit',
        ],
        family: LawFamily.Books,
        subject: 'next',
      },
    ]);
  });

  it('should join nothing to a book that requires nothing', () => {
    // Act
    const joined = joinRequiredBooks(looseBook, library);

    // Assert
    expect(joined).toStrictEqual({
      absent: [],
      findings: [],
      missing: [],
      read: {
        ...looseBook,
        context: {
          books: [],
          chapters: new Set(),
          rules: [],
          settings: [],
        },
      },
    });
  });
});
