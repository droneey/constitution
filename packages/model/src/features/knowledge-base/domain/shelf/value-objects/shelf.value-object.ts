import { listReached } from '../../shared/utils';

declare const brand: unique symbol;

type Brand<TBase, TName extends string> = TBase & {
  readonly [brand]: TName;
};

/** A book's id, as its `book.yaml` names it; never empty. */
type BookId = Brand<string, 'BookId'>;
/** A chapter's id, its folder's name past its `@` mark, or `core`; never empty. */
type ChapterId = Brand<string, 'ChapterId'>;
/** A slice's name: its folder's name, with its `_` mark. */
type SliceName = string;

const checkIsBookId = (text: string): text is BookId => text !== '';

const checkIsChapterId = (text: string): text is ChapterId => text !== '';

const BookId = {
  read: (text: string): BookId | undefined => (checkIsBookId(text) ? text : undefined),
};

interface ChapterLookup {
  readonly has: (chapter: ChapterId) => boolean;
}

const ChapterId = {
  // Why: a folder's name or a name the model spells is never empty, so an empty one is a defect.
  of: (text: string): ChapterId => {
    if (!checkIsChapterId(text)) {
      throw new RangeError('A chapter id is never empty');
    }

    return text;
  },
  checkIsAmong: (text: string, chapters: ChapterLookup): text is ChapterId =>
    checkIsChapterId(text) && chapters.has(text),
  listCoreFirst: <TChaptered>(
    chaptered: readonly TChaptered[],
    idOf: (each: TChaptered) => ChapterId,
  ): readonly TChaptered[] => [
    ...chaptered.filter((each) => idOf(each) === coreChapter),
    ...chaptered.filter((each) => idOf(each) !== coreChapter),
  ],
  read: (text: string): ChapterId | undefined => (checkIsChapterId(text) ? text : undefined),
  readAll: (texts: Iterable<string>): readonly ChapterId[] =>
    [
      ...texts,
    ].filter(checkIsChapterId),
};

const coreChapter: ChapterId = ChapterId.of('core');

const writeRequirement = (requirement: Requirement): string =>
  requirement.slice === undefined ? requirement.book : `${requirement.book}/${requirement.slice}`;

// Why: a book's id, a slice's name past its mark and a record's id share one grammar.
const ID_PART = '[a-z0-9][a-z0-9-]*';

const requirementForm = new RegExp(String.raw`^(?<book>${ID_PART})(?:\/(?<slice>_${ID_PART}))?$`);

const Requirement = {
  read: (text: string): Requirement | undefined => {
    const { book, slice }: Partial<Record<string, string>> =
      requirementForm.exec(text)?.groups ?? {};

    return book === undefined || !checkIsBookId(book)
      ? undefined
      : {
          book,
          slice,
        };
  },
  write: writeRequirement,
};

/** A book a book requires, and the slice of it, none where it requires the book's chapter levels. */
interface Requirement {
  readonly book: BookId;
  readonly slice: SliceName | undefined;
}

interface Chapter {
  readonly parents: ReadonlySet<ChapterId>;
  readonly rank: number;
  readonly requires: ReadonlySet<ChapterId>;
}

interface Book {
  readonly requires: ReadonlySet<Requirement>;
}

interface Shelf {
  readonly books: ReadonlyMap<BookId | undefined, Book>;
  readonly chapters: ReadonlyMap<ChapterId, Chapter>;
}

const listHeldChapters = (shelf: Shelf, texts: Iterable<string>): readonly ChapterId[] =>
  ChapterId.readAll(texts).filter((chapter) => shelf.chapters.has(chapter));

const getRank = (shelf: Shelf, chapter: ChapterId): number =>
  shelf.chapters.get(chapter)?.rank ?? 0;

const closeChapters = (shelf: Shelf, start: Iterable<ChapterId>): ReadonlySet<ChapterId> => {
  const first = [
    ...start,
  ];
  const reached = listReached(first, (chapter) => {
    const found = shelf.chapters.get(chapter);

    return found === undefined
      ? []
      : [
          ...found.parents,
          ...found.requires,
        ];
  });

  return new Set([
    coreChapter,
    ...first,
    ...reached,
  ]);
};

const closeRequires = (shelf: Shelf, chapter: ChapterId): ReadonlySet<ChapterId> =>
  listReached(
    [
      chapter,
    ],
    (node) => shelf.chapters.get(node)?.requires,
  );

const getAncestors = (shelf: Shelf, chapter: ChapterId): ReadonlySet<ChapterId> =>
  listReached(
    [
      chapter,
    ],
    (node) => shelf.chapters.get(node)?.parents,
  );

const listRequirements = (shelf: Shelf, book: BookId | undefined): ReadonlySet<Requirement> => {
  const listOwn = (each: BookId | undefined): readonly Requirement[] => [
    ...(shelf.books.get(each)?.requires ?? []),
  ];

  const start = [
    book,
  ].filter((each) => each !== undefined);
  const books = [
    ...start,
    ...listReached(start, (each) => listOwn(each).map((requirement) => requirement.book)),
  ];

  return new Set(
    new Map(
      books.flatMap(listOwn).map((requirement) => [
        writeRequirement(requirement),
        requirement,
      ]),
    ).values(),
  );
};

const listRequiredBooks = (shelf: Shelf, book: BookId | undefined): ReadonlySet<BookId> =>
  new Set(
    [
      ...listRequirements(shelf, book),
    ]
      .map((requirement) => requirement.book)
      .filter((found) => found !== book),
  );

const checkIsMoreSpecific = (shelf: Shelf, chapter: ChapterId, than: ChapterId): boolean =>
  getRank(shelf, chapter) > getRank(shelf, than) || getAncestors(shelf, chapter).has(than);

const Shelf = {
  checkIsMoreSpecific,
  closeChapters,
  closeRequires,
  getAncestors,
  getRank,
  listHeldChapters,
  listRequiredBooks,
  listRequirements,
};

export type { Brand, SliceName };
export { BookId, ChapterId, coreChapter, ID_PART, Requirement, Shelf };
