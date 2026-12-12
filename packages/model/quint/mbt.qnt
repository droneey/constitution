// Traces for the TypeScript model to replay (tests/proofs/quint-traces.test.ts):
// every step draws a small shelf and a question, and records the spec's answer.
// The code must give the same answer on every state of every trace.
module mbt {
  import structure.* from "./structure"
  import values.* from "./values"

  pure val CHAPTERS: Set[ChapterId] = Set("a", "b", "c", "d")
  pure val ANY_CHAPTER: Set[ChapterId] = CHAPTERS.union(Set(CORE))
  pure val SLICES: Set[SliceName] = Set("", "_code", "_arch")
  pure val CONCEPTS: Set[ConceptId] = Set("k1", "k2")
  pure val PATHS: Set[PathId] = Set("p1", "p2")
  pure val VALUES: Set[Value] =
    0.to(4).map(n => Num(n))
      .union(Set(Text("x"), Text("y")))
      .union(Set("p", "q").powerset().map(s => Items(s)))
  pure val TIGHTENS: Set[Tighten] = Set(Lower, Higher, Subset, Superset, Unordered)
  pure val SETTERS: Set[Setter] =
    tuples(Set("std", "acme"), ANY_CHAPTER, VALUES, CONCEPTS.powerset())
      .map(x => { book: x._1, chapter: x._2, value: x._3, holdsIn: x._4 })

  type Query = {
    start: Set[ChapterId],
    reader: Record,
    named: Record,
    declaration: Declaration,
    concepts: Concepts,
    parameter: Parameter,
    setters: Set[Setter],
    conditions: Set[ChapterId],
    declared: Set[ChapterId],
    path: Set[PathId],
    tighten: Tighten,
    given: Set[Value],
  }

  type Answer = {
    closed: Set[ChapterId],
    requiredBooks: Set[BookId],
    conditions: Set[ChapterId],
    isPlaceSeen: bool,
    isInScope: bool,
    isBound: bool,
    inForce: Set[Value],
    combined: Set[Value],
  }

  var shelf: Shelf
  var query: Query
  var answer: Answer

  pure def answerOf(shelf: Shelf, q: Query): Answer = {
    closed: closure(shelf, q.start),
    requiredBooks: requiredBooks(shelf, "acme"),
    conditions: conditions(shelf, q.reader),
    isPlaceSeen: seesPlace(shelf, q.reader, q.named),
    isInScope: inScope(shelf, q.reader, q.named),
    isBound: binds(shelf, q.declaration, "r1", q.reader),
    inForce: inForce(shelf, q.concepts, q.parameter, q.setters, q.conditions, q.declared, q.path),
    combined: combine(q.tighten, q.given),
  }

  action draw = {
    nondet requires = CHAPTERS.setOfMaps(CHAPTERS.powerset()).oneOf()
    nondet parents = CHAPTERS.setOfMaps(Set(Set()).union(CHAPTERS.map(c => Set(c)))).oneOf()
    nondet ranks = CHAPTERS.setOfMaps(0.to(4)).oneOf()
    nondet acme = Set(Set(), Set({ book: "std", slice: "" }), Set({ book: "std", slice: "_code" }))
      .oneOf()
    nondet start = CHAPTERS.powerset().oneOf()
    nondet rBook = Set("std", "acme").oneOf()
    nondet rHome = ANY_CHAPTER.oneOf()
    nondet rSlice = SLICES.oneOf()
    nondet rWith = CHAPTERS.powerset().oneOf()
    nondet nBook = Set("std", "acme").oneOf()
    nondet nHome = ANY_CHAPTER.oneOf()
    nondet nSlice = SLICES.oneOf()
    nondet nWith = CHAPTERS.powerset().oneOf()
    nondet dBooks = Set(
      { book: "std", slice: "_code" },
      { book: "std", slice: "_arch" },
      { book: "acme", slice: "_code" })
      .powerset()
      .oneOf()
    nondet dChapters = CHAPTERS.powerset().oneOf()
    nondet dOffs = Set(Set(), Set(("std", "r1")), Set(("acme", "r1"))).oneOf()
    nondet dOffChapters = Set(Set(), Set(("std", "a")), Set(("acme", "b"))).oneOf()
    nondet homes = CONCEPTS.setOfMaps(ANY_CHAPTER).oneOf()
    nondet places = CONCEPTS.setOfMaps(PATHS.powerset()).oneOf()
    nondet tighten = TIGHTENS.oneOf()
    nondet fallback = Set(Set(), Set(Num(3)), Set(Text("x")), Set(Items(Set("p", "q")))).oneOf()
    nondet s1 = SETTERS.oneOf()
    nondet s2 = SETTERS.oneOf()
    nondet s3 = SETTERS.oneOf()
    nondet count = 0.to(3).oneOf()
    nondet conds = CHAPTERS.powerset().oneOf()
    nondet declared = CHAPTERS.powerset().oneOf()
    nondet path = Set(Set(), Set("p1"), Set("p2")).oneOf()
    nondet ordered = Set(Lower, Higher, Subset, Superset).oneOf()
    nondet given = VALUES.powerset().filter(s => s.size() <= 3).oneOf()
    val shelf = {
      books: Map("std" -> { requires: Set() }, "acme" -> { requires: acme }),
      chapters: CHAPTERS.mapBy(c =>
        { parent: parents.get(c), requires: requires.get(c), rank: ranks.get(c) }),
    }
    val q = {
      start: start,
      reader: { book: rBook, home: rHome, slice: rSlice, with: rWith, ruleConditions: Set() },
      named: { book: nBook, home: nHome, slice: nSlice, with: nWith, ruleConditions: Set() },
      declaration: {
        books: dBooks,
        chapters: dChapters,
        offs: dOffs,
        lowers: Set(),
        offChapters: dOffChapters,
      },
      concepts: { home: homes, place: places },
      parameter: { tighten: tighten, default: fallback },
      setters: [s1, s2, s3].slice(0, count).foldl(Set(), (acc, s) => acc.union(Set(s))),
      conditions: conds,
      declared: declared,
      path: path,
      tighten: ordered,
      given: given,
    }
    all {
      shelf' = shelf,
      query' = q,
      answer' = answerOf(shelf, q),
    }
  }

  action init = draw
  action step = draw
}
