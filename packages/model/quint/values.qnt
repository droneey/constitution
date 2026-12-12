// Values in force. A place is a set of path ids.
// Why: which paths a concept's glob markers mark is the patterns' question, outside this spec.
module values {
  import structure.* from "./structure"

  type ConceptId = str
  type PathId = str

  // Why: decimals are outside the spec, so a number is whole here.
  type Value = Num(int) | Items(Set[str]) | Text(str)

  type Tighten = Lower | Higher | Subset | Superset | Unordered

  // Why: `default` is empty for `default: null`, which only the project can fill.
  type Parameter = { tighten: Tighten, default: Set[Value] }

  // A `sets` item of a chapter level: its value and the concepts in whose places it holds;
  // `holdsIn` empty is `in: []`, the whole unit.
  type Setter = { book: BookId, chapter: ChapterId, value: Value, holdsIn: Set[ConceptId] }

  // What values read of concepts:
  // each concept's home chapter and its place, its kinds' included,
  // among the chapters the unit holds.
  type Concepts = { home: ConceptId -> ChapterId, place: ConceptId -> Set[PathId] }

  pure def nums(vs: Set[Value]): Set[int] =
    vs.fold(Set(), (acc, v) => match v { | Num(n) => acc.union(Set(n)) | _ => acc })

  pure def itemSets(vs: Set[Value]): Set[Set[str]] =
    vs.fold(Set(), (acc, v) => match v { | Items(s) => acc.union(Set(s)) | _ => acc })

  // The strictest of ordered values: the least, the greatest, what all share, the union.
  // Empty where no value of the parameter's type is given.
  pure def combine(t: Tighten, vs: Set[Value]): Set[Value] = match t {
    | Lower => nums(vs).filter(n => nums(vs).forall(m => n <= m)).map(n => Num(n))
    | Higher => nums(vs).filter(n => nums(vs).forall(m => n >= m)).map(n => Num(n))
    | Subset =>
      if (itemSets(vs).size() == 0) Set()
      else Set(Items(itemSets(vs).fold(itemSets(vs).flatten(), (acc, s) => acc.intersect(s))))
    | Superset =>
      if (itemSets(vs).size() == 0) Set()
      else Set(Items(itemSets(vs).flatten()))
    | Unordered => vs
  }

  pure def rankOf(shelf: Shelf, c: ChapterId): int =
    if (shelf.chapters.keys().contains(c)) shelf.chapters.get(c).rank else 0

  // A chapter's folder parents, closed.
  pure def ancestors(shelf: Shelf, c: ChapterId): Set[ChapterId] =
    range(0, shelf.chapters.keys().size() + 1).foldl(
      if (shelf.chapters.keys().contains(c)) shelf.chapters.get(c).parent else Set(),
      (acc, i) => acc.union(acc.filter(x => shelf.chapters.keys().contains(x))
                               .fold(Set(), (s, x) => s.union(shelf.chapters.get(x).parent))))

  // The more specific setter, whose unordered value replaces the other:
  // first by book, a book over every book it requires;
  // then within one book, a later layer, then a deeper folder.
  pure def outranks(shelf: Shelf, a: Setter, b: Setter): bool =
    if (a.book != b.book) requiredBooks(shelf, a.book).contains(b.book)
    else rankOf(shelf, a.chapter) > rankOf(shelf, b.chapter)
         or (
           rankOf(shelf, a.chapter) == rankOf(shelf, b.chapter)
             and ancestors(shelf, a.chapter).contains(b.chapter))

  // The chapters of the concepts a setter's `in` names, core's aside.
  pure def inChapters(cs: Concepts, s: Setter): Set[ChapterId] =
    s.holdsIn.filter(k => cs.home.keys().contains(k)).map(k => cs.home.get(k)).exclude(Set(CORE))

  // A declared setter's value reaches a reader of these closed conditions:
  // its chapter is core or one the conditions hold, or it holds everywhere;
  // read for a file (`path` holds it), also where its place holds the file;
  // read for no file (`path` empty),
  // also where its `in` names a concept of a chapter the conditions hold.
  pure def reaches(cs: Concepts, s: Setter, conds: Set[ChapterId], path: Set[PathId]): bool = or {
    s.chapter == CORE,
    conds.contains(s.chapter),
    s.holdsIn.size() == 0,
    if (path.size() > 0)
      s.holdsIn.exists(k =>
        cs.place.keys().contains(k) and cs.place.get(k).intersect(path).size() > 0)
    else
      inChapters(cs, s).intersect(conds).size() > 0,
  }

  // The value in force for a reader, the one function for every reader:
  // of the setters the unit declares (`declared`), those that reach the reader;
  // an ordered value, the strictest of the default and theirs;
  // an unordered one, the most specific setters', else the default.
  pure def inForce(
    shelf: Shelf,
    cs: Concepts,
    p: Parameter,
    setters: Set[Setter],
    conds: Set[ChapterId],
    declared: Set[ChapterId],
    path: Set[PathId]): Set[Value] =
    val reader = conds.union(Set(CORE))
    val held = declared.union(Set(CORE))
    val cands = setters.filter(s =>
      (s.chapter == CORE or held.contains(s.chapter)) and reaches(cs, s, reader, path))
    match p.tighten {
      | Unordered =>
        val top = cands.filter(s => not(cands.exists(t => t != s and outranks(shelf, t, s))))
        if (top.size() == 0) p.default else top.map(s => s.value)
      | _ => combine(p.tighten, p.default.union(cands.map(s => s.value)))
    }
}
