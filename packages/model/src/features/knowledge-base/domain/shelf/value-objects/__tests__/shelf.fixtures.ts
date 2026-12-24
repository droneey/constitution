import type { Shelf } from '../shelf.value-object';
import { BookId, ChapterId, Requirement } from '../shelf.value-object';

const buildBookId = (text: string): BookId => {
  const id = BookId.read(text);

  if (id === undefined) {
    throw new RangeError('A book id is never empty');
  }

  return id;
};

const buildRequirement = (text: string): Requirement => {
  const requirement = Requirement.read(text);

  if (requirement === undefined) {
    throw new RangeError('A requirement is a book, or a book and a slice');
  }

  return requirement;
};

const buildChapterIds = (...ids: readonly string[]): ReadonlySet<ChapterId> =>
  new Set(ids.map(ChapterId.create));

type Book = NonNullable<ReturnType<Shelf['books']['get']>>;

type Chapter = NonNullable<ReturnType<Shelf['chapters']['get']>>;

const buildChapter = (rank: number, requires: string[] = [], parents: string[] = []): Chapter => ({
  parents: new Set(parents.map(ChapterId.create)),
  rank,
  requires: new Set(requires.map(ChapterId.create)),
});

const buildBook = (
  ...requires: {
    readonly book: string;
    readonly slice: string | undefined;
  }[]
): Book => ({
  requires: new Set(
    requires.map((requirement) => ({
      book: buildBookId(requirement.book),
      slice: requirement.slice,
    })),
  ),
});

// Why: the shelf of the Quint spec's cases,
// so a case ported from tests/quint/*.test.qnt reads as it does there.
const shelf: Shelf = {
  books: new Map<BookId | undefined, Book>([
    [
      buildBookId('std'),
      buildBook(),
    ],
    [
      buildBookId('acme'),
      buildBook({
        book: 'std',
        slice: '_code',
      }),
    ],
    [
      buildBookId('lean'),
      buildBook({
        book: 'std',
        slice: undefined,
      }),
    ],
  ]),
  chapters: new Map<ChapterId, Chapter>([
    [
      ChapterId.create('javascript'),
      buildChapter(3),
    ],
    [
      ChapterId.create('typescript'),
      buildChapter(3, [
        'javascript',
      ]),
    ],
    [
      ChapterId.create('react'),
      buildChapter(4, [
        'typescript',
      ]),
    ],
    [
      ChapterId.create('python'),
      buildChapter(3),
    ],
    [
      ChapterId.create('web'),
      buildChapter(1),
    ],
    [
      ChapterId.create('web-http'),
      buildChapter(
        1,
        [],
        [
          'web',
        ],
      ),
    ],
  ]),
};

const buildShelf = (chapters: Readonly<Record<string, Chapter>>): Shelf => ({
  books: shelf.books,
  chapters: new Map([
    ...shelf.chapters,
    ...Object.entries(chapters).map(
      ([id, found]): [
        ChapterId,
        Chapter,
      ] => [
        ChapterId.create(id),
        found,
      ],
    ),
  ]),
});

const buildBookShelf = (
  books: readonly (readonly [
    string | undefined,
    readonly string[],
  ])[],
): Shelf => ({
  books: new Map([
    ...shelf.books,
    ...books.map(
      ([id, requires]): [
        BookId | undefined,
        Book,
      ] => [
        id === undefined ? undefined : buildBookId(id),
        {
          requires: new Set(requires.map(buildRequirement)),
        },
      ],
    ),
  ]),
  chapters: shelf.chapters,
});

export {
  buildBookId,
  buildBookShelf,
  buildChapter,
  buildChapterIds,
  buildRequirement,
  buildShelf,
  shelf,
};
