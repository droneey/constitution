import { listReachedNodes } from '../../shared/utils';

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
  create: (text: string): ChapterId => {
    if (!checkIsChapterId(text)) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new RangeError('A chapter id is never empty');
    }

    return text;
  },
  checkIsAmong: (text: string, chapters: ChapterLookup): text is ChapterId =>
    checkIsChapterId(text) && chapters.has(text),
  listCoreFirst: <TChaptered>(
    chaptered: readonly TChaptered[],
    readId: (each: TChaptered) => ChapterId,
  ): readonly TChaptered[] => [
    ...chaptered.filter((each) => readId(each) === coreChapter),
    ...chaptered.filter((each) => readId(each) !== coreChapter),
  ],
  read: (text: string): ChapterId | undefined => (checkIsChapterId(text) ? text : undefined),
  readAll: (texts: Iterable<string>): readonly ChapterId[] =>
    [
      ...texts,
    ].filter(checkIsChapterId),
};

const coreChapter: ChapterId = ChapterId.create('core');

const SLICE_MARK = '_';
// Why: a person names a slice bare after a colon (`book-standard:code`); only its folder holds the `_` mark.
const SLICE_SEPARATOR = ':';

const SliceName = {
  read: (bare: string): SliceName => `${SLICE_MARK}${bare}`,
  write: (slice: SliceName): string => slice.slice(SLICE_MARK.length),
};

const writeSliced = (named: string, slice: SliceName | undefined): string =>
  slice === undefined ? named : `${named}${SLICE_SEPARATOR}${SliceName.write(slice)}`;

const writeRequirement = (requirement: Requirement): string =>
  writeSliced(requirement.book, requirement.slice);

// Why: a book's id, a slice's name past its mark and a record's id share one grammar.
const ID_PART = '[a-z0-9][a-z0-9-]*';

const requirementForm = new RegExp(
  String.raw`^(?<book>${ID_PART})(?:${SLICE_SEPARATOR}(?<slice>${ID_PART}))?$`,
);

const Requirement = {
  read: (text: string): Requirement | undefined => {
    const { book, slice }: Partial<Record<string, string>> =
      requirementForm.exec(text)?.groups ?? {};

    return book === undefined || !checkIsBookId(book)
      ? undefined
      : {
          book,
          slice: slice === undefined ? undefined : SliceName.read(slice),
        };
  },
  write: writeRequirement,
};

/** A book a book requires, and the slice of it, none where it requires the book's chapter levels. */
interface Requirement {
  readonly book: BookId;
  readonly slice: SliceName | undefined;
}

// Why: a declaration names a book by the folder its project's package manager installed it in, from the unit's folder
// (`./node_modules/acme-book`, `.` for the unit's own folder), so the Constitution knows the path and no manager.
interface BookPath {
  readonly path: string;
  readonly slice: SliceName | undefined;
}

type BookItem = BookPath | Requirement;

const PATH_START = '.';

const sliceForm = new RegExp(String.raw`^${ID_PART}$`);

// Why: a path stays inside its unit, so it starts at the unit's folder and never climbs out of it; it ends at a
// book's folder, never a slice's, since a slice is named after the colon.
const readBookPath = (text: string): BookPath | undefined => {
  const cut = text.lastIndexOf(SLICE_SEPARATOR);
  const path = cut === -1 ? text : text.slice(0, cut);
  const slice = cut === -1 ? undefined : text.slice(cut + SLICE_SEPARATOR.length);
  const [start, ...names] = path.split('/');

  if (
    start !== PATH_START ||
    (names.length === 0 && slice === undefined) ||
    names.some((name) => name === '' || name === '.' || name === '..') ||
    names.at(-1)?.startsWith(SLICE_MARK) === true ||
    // Stryker disable next-line ConditionalExpression: `undefined` as text matches the slice form, so testing it refuses nothing
    (slice !== undefined && !sliceForm.test(slice))
  ) {
    return;
  }

  return {
    path,
    slice: slice === undefined ? undefined : SliceName.read(slice),
  };
};

const checkIsBookPath = (listed: BookItem): listed is BookPath => 'path' in listed;

const BookItem = {
  checkIsPath: checkIsBookPath,
  listRequirements: (listing: readonly BookItem[]): readonly Requirement[] =>
    listing.filter((listed): listed is Requirement => !checkIsBookPath(listed)),
  read: (text: string): BookItem | undefined => Requirement.read(text) ?? readBookPath(text),
  write: (listed: BookItem): string =>
    checkIsBookPath(listed) ? writeSliced(listed.path, listed.slice) : writeRequirement(listed),
};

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
  const startChapters = [
    ...start,
  ];
  const reached = listReachedNodes(startChapters, (chapter) => {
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
    ...startChapters,
    ...reached,
  ]);
};

const closeRequires = (shelf: Shelf, chapter: ChapterId): ReadonlySet<ChapterId> =>
  listReachedNodes(
    [
      chapter,
    ],
    (node) => shelf.chapters.get(node)?.requires,
  );

const getAncestors = (shelf: Shelf, chapter: ChapterId): ReadonlySet<ChapterId> =>
  listReachedNodes(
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
    ...listReachedNodes(start, (each) => listOwn(each).map((requirement) => requirement.book)),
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

interface Specificity {
  readonly chapter: ChapterId;
  readonly than: ChapterId;
}

const checkIsMoreSpecific = (shelf: Shelf, { chapter, than }: Specificity): boolean =>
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

export type { BookPath, Brand };
export {
  BookId,
  BookItem,
  ChapterId,
  coreChapter,
  ID_PART,
  Requirement,
  Shelf,
  SliceName,
  writeSliced,
};
