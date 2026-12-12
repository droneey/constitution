// The structure of the model: books, chapters, scope and where a rule binds.
// Why: ids are opaque strings, so Quint compares them and reads nothing inside them.
module structure {
  type BookId = str
  type ChapterId = str
  // a slice's name; "" is the chapter level
  type SliceName = str

  // `<book>` (slice "": its chapter levels only) or `<book>:<slice>`
  // (that slice with the chapter levels)
  type Requirement = { book: BookId, slice: SliceName }

  // A chapter's id names one thing in every book: its folder parent and layer are the same
  // everywhere, and each book adds to its `requires`.
  type Chapter = { parent: Set[ChapterId], requires: Set[ChapterId], rank: int }

  type Book = { requires: Set[Requirement] }

  type Shelf = { books: BookId -> Book, chapters: ChapterId -> Chapter }

  // Where a record lies and what it holds with.
  // A preset entry takes its rule's conditions as a rule lies under its folder;
  // every other record's `ruleConditions` is empty.
  type Record = {
    book: BookId,
    home: ChapterId,
    slice: SliceName,
    with: Set[ChapterId],
    ruleConditions: Set[ChapterId],
  }

  pure val CORE: ChapterId = "core"

  // A chapter's folder parents and what it requires, one step.
  pure def widen(shelf: Shelf, cs: Set[ChapterId]): Set[ChapterId] =
    cs.union(cs.filter(c => shelf.chapters.keys().contains(c))
               .fold(
                 Set(),
                 (acc, c) =>
                   acc.union(shelf.chapters.get(c).parent).union(shelf.chapters.get(c).requires)))

  // Each chapter, its folder parents and what it requires, closed; and core.
  pure def closure(shelf: Shelf, start: Set[ChapterId]): Set[ChapterId] =
    range(0, shelf.chapters.keys().size() + 1)
      .foldl(start.union(Set(CORE)), (acc, i) => widen(shelf, acc))

  // A record's conditions, closed: its home, its `with`, an entry's rule's conditions; with core.
  pure def conditions(shelf: Shelf, r: Record): Set[ChapterId] =
    closure(shelf, Set(r.home).union(r.with).union(r.ruleConditions))

  // The requirements a book reaches, directly or through the books it requires.
  pure def required(shelf: Shelf, b: BookId): Set[Requirement] =
    range(0, shelf.books.keys().size() + 1).foldl(
      if (shelf.books.keys().contains(b)) shelf.books.get(b).requires else Set(),
      (acc, i) => acc.union(acc.filter(q => shelf.books.keys().contains(q.book))
                                .fold(Set(), (s, q) => s.union(shelf.books.get(q.book).requires))))

  pure def requiredBooks(shelf: Shelf, b: BookId): Set[BookId] =
    required(shelf, b).map(q => q.book).exclude(Set(b))

  // Whether record `r` sees the place of record `t`:
  // the chapter level of every chapter of its conditions;
  // in a slice, that same slice of them and never another of its book;
  // of each book its book requires, those chapters' levels and the slices required.
  pure def seesPlace(shelf: Shelf, r: Record, t: Record): bool = and {
    conditions(shelf, r).contains(t.home),
    if (t.book == r.book)
      t.slice == "" or t.slice == r.slice
    else
      required(shelf, r.book)
        .exists(q => q.book == t.book and (t.slice == "" or q.slice == t.slice)),
  }

  // A reference from `r` to `t` is in scope:
  // `r` sees `t`'s place and its conditions hold every chapter of `t`'s `with`.
  // Anything else is `refers-outside-scope`.
  pure def inScope(shelf: Shelf, r: Record, t: Record): bool =
    seesPlace(shelf, r, t) and t.with.subseteq(conditions(shelf, r))

  // `offs`: rules turned off; `lowers`: MUSTs lowered to SHOULD, each `(book, rule id)`;
  // `offChapters`: a book's chapters turned off, each `(book, chapter)`,
  // which turns off every rule of that book whose home it is.
  type Declaration = {
    books: Set[Requirement],
    chapters: Set[ChapterId],
    offs: Set[(BookId, str)],
    lowers: Set[(BookId, str)],
    offChapters: Set[(BookId, ChapterId)],
  }

  // The chapters a declaration holds: those it lists, closed under folder parents and `requires`;
  // and core.
  pure def holds(shelf: Shelf, d: Declaration): Set[ChapterId] = closure(shelf, d.chapters)

  // A rule binds in a unit whose declaration brings its slice,
  // holds its conditions and does not turn it off, nor its book's chapter of its home.
  // A rule always lies in a slice.
  pure def binds(shelf: Shelf, d: Declaration, id: str, r: Record): bool = and {
    r.slice != "",
    d.books.contains({ book: r.book, slice: r.slice }),
    conditions(shelf, r).subseteq(holds(shelf, d)),
    not(d.offs.contains((r.book, id))),
    not(d.offChapters.contains((r.book, r.home))),
  }
}
