import { describe, expect, it } from 'bun:test';

import type { ChapterRecord } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildChapterIds,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import { joinRequiredBooks } from '../join-books.value-object';
import { appBook, baseBook, extraBook, kitBook, looseBook, ownBook } from './join-books.fixtures';

const library = [
  baseBook,
  extraBook,
  looseBook,
  ownBook,
];

const buildUnmet = prepareFinding(LawFamily.Dependencies, FindingCode.NamesNothing);

const buildDiffers = prepareFinding(LawFamily.Books, FindingCode.ChapterDiffers);

const buildRecord = (
  id: string,
  layer: Layer,
  fields: Partial<ChapterRecord> = {},
): ChapterRecord => ({
  id: ChapterId.create(id),
  layer,
  parent: undefined,
  requires: [],
  sets: new Map(),
  ...fields,
});

describe('joinRequiredBooks', () => {
  it('should find each requirement of the own book that names no book or slice, once, and each chapter the books write otherwise', () => {
    // Act
    const { findings } = joinRequiredBooks(ownBook, library);

    // Assert
    expect(findings).toStrictEqual([
      buildUnmet('std', 'book', 'requires', 'base:nope'),
      buildUnmet('std', 'book', 'requires', 'ghost'),
      buildUnmet('std', 'book', 'requires', 'std'),
      buildDiffers('react', 'std', 'base'),
    ]);
  });

  it('should hold each requirement of the own book that names no book or slice as data', () => {
    // Act
    const { missing } = joinRequiredBooks(ownBook, library);

    // Assert
    expect(missing).toStrictEqual([
      buildRequirement('base:nope'),
      buildRequirement('ghost'),
      buildRequirement('std'),
    ]);
  });

  it('should hold each book a reached requirement names that the library lacks, once, though not a lacking slice', () => {
    // Act
    const { absent } = joinRequiredBooks(ownBook, library);

    // Assert
    expect(absent).toStrictEqual([
      buildBookId('ghost'),
      buildBookId('std'),
      buildBookId('gone'),
    ]);
  });

  it("should keep an own chapter's sets, gain a required one's requirements and add a chapter only a required book holds, as context", () => {
    // Act
    const { read } = joinRequiredBooks(ownBook, library);

    // Assert
    expect({
      chapters: read.chapters,
      context: read.context.chapters,
    }).toStrictEqual({
      chapters: [
        buildRecord('core', Layer.Core, {
          sets: new Map([
            [
              'width',
              {
                holdsIn: [],
                value: 4,
              },
            ],
          ]),
        }),
        buildRecord('react', Layer.Implementations, {
          requires: [
            ChapterId.create('python'),
          ],
        }),
        buildRecord('python', Layer.Languages),
      ],
      context: buildChapterIds('python'),
    });
  });

  it("should add the required books' records, qualified by their books", () => {
    // Act
    const { read } = joinRequiredBooks(ownBook, library);

    // Assert
    expect(
      [
        read.concepts,
        read.factTypes,
        read.markers,
        read.parameters,
        read.context.rules,
      ].map((records) => records.map((record) => record.id).join(' ')),
    ).toStrictEqual([
      'base/code base/module',
      'base/code-calls-code',
      'base/code.glob base/code.regex base/code.tree base/code.event base/code.none',
      'base/width',
      'base/keep-it base/say-it',
    ]);
  });

  it("should hold each book required, directly and through another, and its chapters' settings, their parameters and concepts qualified by the book", () => {
    // Act
    const { read } = joinRequiredBooks(ownBook, library);

    // Assert
    expect({
      books: read.context.books.map((book) => book.id),
      settings: read.context.settings,
    }).toStrictEqual({
      books: [
        buildBookId('base'),
        buildBookId('extra'),
      ],
      settings: [
        {
          book: buildBookId('base'),
          chapter: buildRecord('core', Layer.Core, {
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
          }),
        },
        {
          book: buildBookId('base'),
          chapter: buildRecord('python', Layer.Languages),
        },
        {
          book: buildBookId('base'),
          chapter: buildRecord('react', Layer.Platforms, {
            requires: [
              ChapterId.create('python'),
            ],
          }),
        },
        {
          book: buildBookId('extra'),
          chapter: buildRecord('python', Layer.Capabilities),
        },
        {
          book: buildBookId('extra'),
          chapter: buildRecord('core', Layer.Core),
        },
      ],
    });
  });

  it("should add a required book's chapters in the order of their ids, and find one it nests under another parent", () => {
    // Act
    const { findings, read } = joinRequiredBooks(appBook, [
      kitBook,
    ]);

    // Assert
    expect({
      chapters: read.chapters.map((chapter) => chapter.id),
      findings,
    }).toStrictEqual({
      chapters: [
        'core',
        'next',
        'go',
        'react',
        'web',
      ].map(ChapterId.create),
      findings: [
        buildDiffers('next', 'app', 'kit'),
      ],
    });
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
