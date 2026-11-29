import type { Shelf } from '../shelf.value-object';
import { BookId, ChapterId, Requirement } from '../shelf.value-object';

const bookIdOf = (text: string): BookId => {
  const id = BookId.read(text);

  if (id === undefined) {
    throw new RangeError('A book id is never empty');
  }

  return id;
};

const requirementOf = (text: string): Requirement => {
  const requirement = Requirement.read(text);

  if (requirement === undefined) {
    throw new RangeError('A requirement is a book, or a book and a slice');
  }

  return requirement;
};

type Book = NonNullable<ReturnType<Shelf['books']['get']>>;

type Chapter = NonNullable<ReturnType<Shelf['chapters']['get']>>;

const chapterOf = (rank: number, requires: string[] = [], parents: string[] = []): Chapter => ({
  parents: new Set(parents.map(ChapterId.of)),
  rank,
  requires: new Set(requires.map(ChapterId.of)),
});

const book = (
  ...requires: {
    readonly book: string;
    readonly slice: string | undefined;
  }[]
): Book => ({
  requires: new Set(
    requires.map((requirement) => ({
      book: bookIdOf(requirement.book),
      slice: requirement.slice,
    })),
  ),
});

// Why: the shelf of the Quint spec's cases, so a case ported from tests/quint/*.test.qnt reads as it does there.
const shelf: Shelf = {
  books: new Map<BookId | undefined, Book>([
    [
      bookIdOf('std'),
      book(),
    ],
    [
      bookIdOf('acme'),
      book({
        book: 'std',
        slice: '_code',
      }),
    ],
    [
      bookIdOf('lean'),
      book({
        book: 'std',
        slice: undefined,
      }),
    ],
  ]),
  chapters: new Map<ChapterId, Chapter>([
    [
      ChapterId.of('javascript'),
      chapterOf(3),
    ],
    [
      ChapterId.of('typescript'),
      chapterOf(3, [
        'javascript',
      ]),
    ],
    [
      ChapterId.of('react'),
      chapterOf(4, [
        'typescript',
      ]),
    ],
    [
      ChapterId.of('python'),
      chapterOf(3),
    ],
    [
      ChapterId.of('web'),
      chapterOf(1),
    ],
    [
      ChapterId.of('web-http'),
      chapterOf(
        1,
        [],
        [
          'web',
        ],
      ),
    ],
  ]),
};

const shelfWith = (chapters: Readonly<Record<string, Chapter>>): Shelf => ({
  books: shelf.books,
  chapters: new Map([
    ...shelf.chapters,
    ...Object.entries(chapters).map(
      ([id, found]): [
        ChapterId,
        Chapter,
      ] => [
        ChapterId.of(id),
        found,
      ],
    ),
  ]),
});

const shelfWithBooks = (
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
        id === undefined ? undefined : bookIdOf(id),
        {
          requires: new Set(requires.map(requirementOf)),
        },
      ],
    ),
  ]),
  chapters: shelf.chapters,
});

export { bookIdOf, chapterOf, requirementOf, shelf, shelfWith, shelfWithBooks };
