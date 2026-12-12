// Traces for the TypeScript laws to replay
// (tests/proofs/quint-laws.test.ts): every step draws a small shelf with
// records, rules, parameters and a declaration, and records every finding the spec's laws give.
module mbt_laws {
  import structure.* from "./structure"
  import values.* from "./values"
  import laws.* from "./laws"

  pure val CHAPTERS: Set[ChapterId] = Set("a", "b", "c", "d")
  pure val ANY_CHAPTER: Set[ChapterId] = CHAPTERS.union(Set(CORE))
  pure val SLICES: Set[SliceName] = Set("", "_code", "_arch")
  pure val CONCEPTS: Set[ConceptId] = Set("k1", "k2", "k3")
  pure val RULES: Set[RuleId] = Set("r1", "r2", "r3")
  pure val PARAMETERS: Set[str] = Set("pa", "pb")
  pure val PATHS: Set[PathId] = Set("p1", "p2")
  pure val KEYS: Set[Key] =
    RULES.map(r => { kind: "rule", id: r }).union(CONCEPTS.map(c => { kind: "concept", id: c }))
  pure val WITHS: Set[Set[ChapterId]] = Set(Set(), Set("a"), Set("b"), Set("a", "b"), Set("c"))
  pure val RECORDS: Set[Record] =
    tuples(Set("std", "acme"), ANY_CHAPTER, SLICES, WITHS)
      .map(x => { book: x._1, home: x._2, slice: x._3, with: x._4, ruleConditions: Set() })
  pure val CANDIDATE_REFS: Set[Reference] = Set(
    { from: { kind: "rule", id: "r1" }, to: { kind: "concept", id: "k1" }, via: "about" },
    { from: { kind: "rule", id: "r2" }, to: { kind: "concept", id: "k2" }, via: "bold" },
    { from: { kind: "rule", id: "r3" }, to: { kind: "concept", id: "k3" }, via: "about" },
    { from: { kind: "concept", id: "k1" }, to: { kind: "concept", id: "k2" }, via: "kind_of" },
    { from: { kind: "rule", id: "r1" }, to: { kind: "rule", id: "r2" }, via: "tightens" },
  )
  pure val VALUES: Set[Value] = 0.to(4).map(n => Num(n)).union(Set(Text("x"), Text("y")))
  pure val SETTERS: Set[Setter] =
    tuples(Set("std", "acme"), ANY_CHAPTER, VALUES, Set(Set(), Set("k1"), Set("k2")))
      .map(x => { book: x._1, chapter: x._2, value: x._3, holdsIn: x._4 })
  pure val RULE_FACTS: Set[Rule] =
    tuples(Set(Must, Should), CONCEPTS, Set("f", "g"), Set(Set(), Set("r1"), Set("r2"), Set("r3")),
           Set(Set(), Set("pa"), Set("pb")),
           Set((None, None), (Some("a"), Some(0)), (Some("b"), Some(0)), (Some("b"), Some(1))))
      .map(x =>
        {
          level: x._1,
          about: x._2,
          role: x._6._1,
          rolePos: x._6._2,
          factType: x._3,
          tightens: x._4,
          params: x._5,
        })
  pure val PARAMETER_POOL: Set[Parameter] =
    tuples(Set(Lower, Higher, Unordered), Set(Set(), Set(Num(3)), Set(Text("x"))))
      .map(x => { tighten: x._1, default: x._2 })

  var model: Model
  var declaration: Declaration
  var readers: Set[Set[ChapterId]]
  var findings: Set[Finding]

  pure def findingsOf(m: Model, d: Declaration, rs: Set[Set[ChapterId]]): Set[Finding] =
    lawsD(m.shelf)
      .union(requiresUnmet(m.shelf, "app", d))
      .union(lawsV3(m))
      .union(lawS(m))
      .union(lawMisplaced(m))
      .union(lawWithImplied(m))
      .union(lawsP3(m))
      .union(tightensOutsideScope(m))
      .union(
        PARAMETERS.fold(
          Set(),
          (acc, p) => acc.union(setWithoutEffect(m, p)).union(setClash(m, "app", d, p, rs))))
      .union(valueUnset(m, "app", d))
      .union(overrideBindsNothing(m, "app", d))
      .union(overrideInOffChapter(m, "app", d))

  action draw = {
    nondet requires = CHAPTERS.setOfMaps(CHAPTERS.powerset()).oneOf()
    nondet parents = CHAPTERS.setOfMaps(Set(Set()).union(CHAPTERS.map(c => Set(c)))).oneOf()
    nondet ranks = CHAPTERS.setOfMaps(0.to(4)).oneOf()
    nondet acme = Set(Set(), Set({ book: "std", slice: "" }), Set({ book: "std", slice: "_code" }))
      .oneOf()
    nondet records = KEYS.setOfMaps(RECORDS).oneOf()
    nondet refs = CANDIDATE_REFS.powerset().oneOf()
    nondet genus = CONCEPTS.setOfMaps(Set(Set()).union(CONCEPTS.map(c => Set(c)))).oneOf()
    nondet wholes = CONCEPTS.setOfMaps(Set(Set()).union(CONCEPTS.map(c => Set(c)))).oneOf()
    nondet rules = RULES.setOfMaps(RULE_FACTS).oneOf()
    nondet parameters = PARAMETERS.setOfMaps(PARAMETER_POOL).oneOf()
    nondet sa = SETTERS.oneOf()
    nondet sb = SETTERS.oneOf()
    nondet sc = SETTERS.oneOf()
    nondet split = 0.to(3).oneOf()
    nondet homes = CONCEPTS.setOfMaps(ANY_CHAPTER).oneOf()
    nondet places = CONCEPTS.setOfMaps(PATHS.powerset()).oneOf()
    nondet dBooks = Set(
      { book: "std", slice: "_code" },
      { book: "std", slice: "_arch" },
      { book: "acme", slice: "_code" })
      .powerset()
      .oneOf()
    nondet dChapters = CHAPTERS.powerset().oneOf()
    nondet dOffs = Set(Set(), Set(("std", "r1")), Set(("acme", "r2"))).oneOf()
    nondet dLowers = Set(Set(), Set(("std", "r3"))).oneOf()
    nondet dOffChapters = Set(
      Set(),
      Set(("std", "a")),
      Set(("acme", "b")),
      Set(("std", "a"), ("std", "b")))
      .oneOf()
    nondet rs = Set(Set(), Set("a"), Set("a", "b"), Set("c")).powerset().oneOf()
    val shelf = {
      books: Map("std" -> { requires: Set() }, "acme" -> { requires: acme }),
      chapters: CHAPTERS.mapBy(c =>
        { parent: parents.get(c), requires: requires.get(c), rank: ranks.get(c) }),
    }
    val m = {
      shelf: shelf,
      records: records,
      refs: refs,
      genus: genus,
      partOf: wholes,
      rules: rules,
      parameters: parameters,
      sets: Map("pa" -> [sa, sb, sc].slice(0, split).foldl(Set(), (acc, s) => acc.union(Set(s))),
                "pb" -> [sc, sa].slice(0, split % 3).foldl(Set(), (acc, s) => acc.union(Set(s)))),
      concepts: { home: homes, place: places },
    }
    val d = {
      books: dBooks,
      chapters: dChapters,
      offs: dOffs,
      lowers: dLowers,
      offChapters: dOffChapters,
    }
    all {
      model' = m,
      declaration' = d,
      readers' = rs,
      findings' = findingsOf(m, d, rs),
    }
  }

  action init = draw
  action step = draw
}
