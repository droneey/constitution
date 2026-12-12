// The laws over structure, each a function from the records to its findings.
// Why: laws that read text, globs, regex or decimals hold no structure to model,
// so they are outside this spec.
module laws {
  import structure.* from "./structure"
  import values.* from "./values"

  // Why: Quint writes no text, so a finding that names a place carries it whole,
  // its book "" in the reader's own, and the replay writes its name as the code does,
  // last in the detail.
  type Place = { book: BookId, chapter: ChapterId, slice: SliceName }

  type Finding = { law: str, code: str, subject: str, detail: List[str], place: Option[Place] }

  type RuleId = str
  type Level = Must | Should
  type Option[a] = Some(a) | None

  // A record named by its kind and id:
  // "rule", "concept", "fact-type", "parameter", "marker", "entry", "chapter".
  type Key = { kind: str, id: str }

  // A name a record writes: a field, a bold word, `${parameter}`, `${marker}`.
  type Reference = { from: Key, to: Key, via: str }

  // `rolePos` is the about role's position among its fact type's roles.
  type Rule = {
    level: Level,
    about: ConceptId,
    role: Option[str],
    rolePos: Option[int],
    factType: str,
    tightens: Set[RuleId],
    params: Set[str],
  }

  type Model = {
    shelf: Shelf,
    records: Key -> Record,
    refs: Set[Reference],
    genus: ConceptId -> Set[ConceptId],
    partOf: ConceptId -> Set[ConceptId],
    rules: RuleId -> Rule,
    parameters: str -> Parameter,
    // the chapter level's `sets` of each book: parameter -> its setters
    sets: str -> Set[Setter],
    concepts: Concepts,
  }

  pure def finding(law: str, code: str, subject: str, detail: List[str]): Finding =
    { law: law, code: code, subject: subject, detail: detail, place: None }

  // A finding that names the place of `t` as `r` reads it.
  pure def placeFinding(
    law: str,
    code: str,
    subject: str,
    detail: List[str],
    r: Record,
    t: Record): Finding =
    { law: law, code: code, subject: subject, detail: detail,
      place: Some({ book: if (t.book == r.book) "" else t.book, chapter: t.home, slice: t.slice }) }

  pure def at(m: Model, k: Key): Record = m.records.get(k)

  pure def has(m: Model, k: Key): bool = m.records.keys().contains(k)

  // What a chapter requires, closed (not its folder parents).
  pure def requiresClosure(shelf: Shelf, c: ChapterId): Set[ChapterId] =
    range(0, shelf.chapters.keys().size() + 1).foldl(
      if (shelf.chapters.keys().contains(c)) shelf.chapters.get(c).requires else Set(),
      (acc, i) => acc.union(acc.filter(x => shelf.chapters.keys().contains(x))
                               .fold(Set(), (s, x) => s.union(shelf.chapters.get(x).requires))))

  pure def lawsD(shelf: Shelf): Set[Finding] =
    shelf.chapters.keys().fold(Set(), (out, c) =>
      val ch = shelf.chapters.get(c)
      out
        .union(
          ch.requires.filter(u => rankOf(shelf, u) > ch.rank)
            .map(u => finding("D", "against-the-chain", c, [u])))
        .union(ch.requires.intersect(ch.parent).map(u => finding("D", "requires-parent", c, [u])))
        .union(
          ch.requires.filter(u => requiresClosure(shelf, u).contains(c))
            .map(u => finding("D", "requires-cycle", c, [u])))
        // a written requirement another requirement, or the folder parent, already gives
        .union(ch.requires.fold(Set(), (s, u) => s.union(
          ch.requires.union(ch.parent).filter(v => v != u and closure(shelf, Set(v)).contains(u))
                     .map(v => finding("D", "requires-redundant", c, [u, v]))))))

  // A declaration holds every chapter a chapter it declares requires, or its folder parent.
  pure def requiresUnmet(shelf: Shelf, name: str, d: Declaration): Set[Finding] =
    d.chapters.filter(t => shelf.chapters.keys().contains(t)).fold(Set(), (out, t) =>
      out.union(shelf.chapters.get(t).requires.union(shelf.chapters.get(t).parent)
                  .filter(u => not(d.chapters.contains(u)))
                  .map(u => finding("D", "requires-unmet", name, [t, u]))))

  pure def above(m: Model, c: ConceptId): Set[ConceptId] =
    range(0, m.genus.keys().size() + 1).foldl(
      if (m.genus.keys().contains(c)) m.genus.get(c) else Set(),
      (acc, i) =>
        acc.union(
          acc.filter(x => m.genus.keys().contains(x))
            .fold(Set(), (s, x) => s.union(m.genus.get(x)))))

  pure def within(m: Model, c: ConceptId): Set[ConceptId] =
    range(0, m.partOf.keys().size() + 1).foldl(
      if (m.partOf.keys().contains(c)) m.partOf.get(c) else Set(),
      (acc, i) =>
        acc.union(
          acc.filter(x => m.partOf.keys().contains(x))
            .fold(Set(), (s, x) => s.union(m.partOf.get(x)))))

  // Why: a concept that is part of itself is recursion, not a cycle.
  pure def lawsV3(m: Model): Set[Finding] =
    m.genus.keys().filter(c => above(m, c).contains(c))
      .fold(Set(), (out, c) => out.union(m.genus.get(c).filter(x => above(m, x).contains(c))
                                          .map(x => finding("V3", "genus-cycle", c, [x]))))
      .union(m.partOf.keys().fold(Set(), (out, c) =>
        out.union(m.partOf.get(c).filter(x => x != c and within(m, x).contains(c))
                    .map(x => finding("V3", "part-cycle", c, [x])))))

  // The fields whose names the S law reads.
  pure val SCOPED_VIAS: Set[str] = Set(
    "about",
    "bold",
    "concept",
    "fact_type",
    "host",
    "in",
    "kind_of",
    "part_of",
    "pattern",
    "reference",
    "role",
    "sets",
    "statement")

  // A reference whose reader does not see the named record's place,
  // or whose conditions lack a chapter of its `with`.
  pure def lawS(m: Model): Set[Finding] =
    m.refs.filter(r => SCOPED_VIAS.contains(r.via) and has(m, r.from) and has(m, r.to))
      .fold(Set(), (out, r) =>
        val reader = at(m, r.from)
        val named = at(m, r.to)
        out
          .union(if (seesPlace(m.shelf, reader, named)) Set()
                 else Set(
                   placeFinding(
                     "S",
                     "refers-outside-scope",
                     r.from.id,
                     [r.via, r.to.id],
                     reader,
                     named)))
          .union(named.with.exclude(conditions(m.shelf, reader))
                   .map(w => finding("S", "refers-outside-scope", r.from.id, [r.via, r.to.id, w]))))

  // A later layer, or a deeper folder of the other.
  pure def moreSpecific(shelf: Shelf, t: ChapterId, h: ChapterId): bool =
    rankOf(shelf, t) > rankOf(shelf, h) or ancestors(shelf, t).contains(h)

  // Every record but a rule lies in the most specific of its chapters:
  // no condition is more specific than its home.
  // Why: a rule lies at the path the placement law gives it by its conditions and its subject,
  // and a tie names its chapters in order, which no set of strings here holds,
  // so that law is outside this spec.
  pure def lawMisplaced(m: Model): Set[Finding] =
    m.records.keys().filter(k => k.kind != "rule").fold(Set(), (out, k) =>
      val r = at(m, k)
      out.union(r.with.union(r.ruleConditions).filter(w => moreSpecific(m.shelf, w, r.home))
                  .map(w => finding("B", "misplaced", k.id, [k.kind, r.home, w]))))

  // A `with` names no chapter the home is, requires or lies under, and none another item requires.
  pure def lawWithImplied(m: Model): Set[Finding] =
    m.records.keys().fold(Set(), (out, k) =>
      val r = at(m, k)
      out
        .union(r.with.filter(t => closure(m.shelf, Set(r.home)).contains(t))
                 .map(t => finding("P2", "with-implied", k.id, [t, r.home])))
        .union(r.with.fold(Set(), (s, t) => s.union(
          r.with.filter(u => u != t and requiresClosure(m.shelf, u).contains(t))
                .map(u => finding("P2", "with-implied", k.id, [t, u]))))))

  pure def tightensChain(m: Model, r: RuleId): Set[RuleId] =
    range(0, m.rules.keys().size() + 1).foldl(
      if (m.rules.keys().contains(r)) m.rules.get(r).tightens else Set(),
      (acc, i) =>
        acc.union(
          acc.filter(x => m.rules.keys().contains(x))
            .fold(Set(), (s, x) => s.union(m.rules.get(x).tightens))))

  pure def ruleKey(r: RuleId): Key = { kind: "rule", id: r }

  pure def roleName(role: Option[str]): str = match role { | Some(name) => name | None => "" }

  pure def lawsP3(m: Model): Set[Finding] =
    m.rules.keys().fold(Set(), (out, r) =>
      val rule = m.rules.get(r)
      out.union(rule.tightens.filter(s => m.rules.keys().contains(s)).fold(Set(), (acc, s) =>
        val target = m.rules.get(s)
        acc
          .union(
            if (tightensChain(m, s).contains(r)) Set(finding("P3", "cycle", r, [s])) else Set())
          .union(
            if (
              target.level == Must and rule.level == Should)
              Set(finding("P3", "level-weaker", r, [s]))
              else Set())
          .union(if (rule.factType != target.factType)
                   Set(finding("P3", "fact-type-differs", r, [s, rule.factType, target.factType]))
                     else Set())
          .union(
            if (
              rule.about != target.about and not(above(m, rule.about).contains(target.about)))
              Set(finding("P3", "concept-not-a-kind", r, [s, rule.about, target.about]))
              else Set())
          // the same about role: by name, or by its position in each fact type
          .union(if (rule.role != None and target.role != None and rule.role != target.role
                     and not(rule.rolePos != None and rule.rolePos == target.rolePos))
                   Set(
                     finding(
                       "P3",
                       "role-differs",
                       r,
                       [s, roleName(rule.role), roleName(target.role)]))
                     else Set())
          // the target's own chapters, its home and `with`, are held by the rule's conditions
          .union(if (has(m, ruleKey(r)) and has(m, ruleKey(s)))
                   Set(at(m, ruleKey(s)).home).exclude(Set(CORE)).union(at(m, ruleKey(s)).with)
                     .exclude(conditions(m.shelf, at(m, ruleKey(r))))
                     .map(t => finding("P3", "when-wider", r, [s, t]))
                 else Set()))))

  pure def everywhere(s: Setter): bool = s.chapter == CORE or s.holdsIn.size() == 0

  pure def upEq(m: Model, c: ConceptId): Set[ConceptId] = above(m, c).union(Set(c))

  // `t`'s value holds wherever `s`'s does, by place.
  pure def covers(m: Model, t: Setter, s: Setter): bool =
    everywhere(t)
      or (
        not(everywhere(s)) and s.holdsIn.forall(c => t.holdsIn.exists(k => upEq(m, c).contains(k))))

  pure def placeOf(m: Model, k: ConceptId): Set[PathId] =
    if (m.concepts.place.keys().contains(k)) m.concepts.place.get(k) else Set()

  // Some file takes both values by place:
  // one holds everywhere, one concept of each is a kind of the other,
  // or a path lies in both places.
  pure def placesMeet(m: Model, a: Setter, b: Setter): bool = or {
    everywhere(a),
    everywhere(b),
    a.holdsIn.exists(x => b.holdsIn.exists(y => upEq(m, y).contains(x) or upEq(m, x).contains(y))),
    a.holdsIn.exists(x => b.holdsIn.exists(y => placeOf(m, x).intersect(placeOf(m, y)).size() > 0)),
  }

  // The chapters whose values hold wherever a setter's chapter does.
  pure def setterClosure(m: Model, s: Setter): Set[ChapterId] =
    closure(m.shelf, Set(s.chapter)).union(ancestors(m.shelf, s.chapter))

  // Why: Quint orders no text,
  // so the labels a value adds nothing to are written in the code-point order
  // of the labels the specs and the traces draw.
  pure val LABEL_ORDER: List[str] = ["a", "b", "c", "core", "d", "javascript", "typescript"]

  pure val LABEL_RANK: str -> int =
    range(0, LABEL_ORDER.length()).foldl(Map(), (ranks, i) => ranks.put(LABEL_ORDER[i], i))

  // Why: `get` stops the run on a label outside LABEL_ORDER,
  // which would otherwise be left out unseen.
  pure def sortLabels(labels: Set[str]): List[str] =
    val ranks = labels.map(l => LABEL_RANK.get(l))
    range(0, LABEL_ORDER.length())
      .select(i => ranks.contains(i))
      .foldl([], (sorted, i) => sorted.append(LABEL_ORDER[i]))

  // What a value adds nothing to:
  // the default, else the first label, in order, of a value that alone leaves it nothing to add,
  // else every label it was weighed against.
  pure def underValues(t: Tighten, cands: Set[{ label: str, value: Value }], v: Value): List[str] =
    val alone = cands.filter(c => c.value != v and combine(t, Set(c.value, v)) == Set(c.value))
      .map(c => c.label)
    val weighed = cands.map(c => c.label)
    val defaults = if (weighed.contains("default")) ["default"] else []
    if (alone.contains("default")) ["default"]
    else if (sortLabels(alone).length() > 0) sortLabels(alone).slice(0, 1)
    else defaults.concat(sortLabels(weighed))

  // A `sets` value of an ordered parameter
  // that leaves the strictest of the default and of every value that holds wherever it does
  // as it was, and differs from it, never holds.
  pure def setWithoutEffect(m: Model, pid: str): Set[Finding] =
    val p = m.parameters.get(pid)
    val items = if (m.sets.keys().contains(pid)) m.sets.get(pid) else Set()
    match p.tighten {
      | Unordered => Set()
      | _ => items.fold(Set(), (out, s) =>
        val books = requiredBooks(m.shelf, s.book).union(Set(s.book))
        val others = items.filter(t =>
          t != s
            and books.contains(t.book)
            and setterClosure(m, s).contains(t.chapter)
            and covers(m, t, s))
          .map(t => { label: t.chapter, value: t.value })
        val cands = p.default.map(d => { label: "default", value: d }).union(others)
                     .filter(c => combine(p.tighten, Set(c.value)).size() > 0)
        val held = combine(p.tighten, cands.map(c => c.value))
        if (
          held.size() == 1
            and not(held.contains(s.value))
            and combine(p.tighten, held.union(Set(s.value))) == held)
          out.union(
            Set(
              finding(
                "P4",
                "set-without-effect",
                s.chapter,
                [pid].concat(underValues(p.tighten, cands, s.value)))))
        else out)
    }

  // A third setter that outranks one of the two and holds wherever they meet settles their clash.
  pure def settles(m: Model, c: Setter, a: Setter, b: Setter): bool = and {
    c != a,
    c != b,
    outranks(m.shelf, c, a) or outranks(m.shelf, c, b),
    or {
      not(everywhere(a)) and covers(m, c, a),
      not(everywhere(b)) and covers(m, c, b),
      covers(m, c, a) and covers(m, c, b),
    },
  }

  // The books whose values a declaration takes: those it lists, and what each requires.
  pure def declarationBooks(shelf: Shelf, d: Declaration): Set[BookId] =
    d.books.map(q => q.book).fold(Set(), (s, b) => s.union(Set(b)).union(requiredBooks(shelf, b)))

  // Two different unordered values one written declaration holds for a reader that binds there,
  // neither outranked, whose places meet, and that no third setter settles.
  pure def setClash(
    m: Model,
    name: str,
    d: Declaration,
    pid: str,
    readers: Set[Set[ChapterId]]): Set[Finding] =
    val p = m.parameters.get(pid)
    val books = declarationBooks(m.shelf, d)
    val held = holds(m.shelf, d)
    val present = (if (m.sets.keys().contains(pid)) m.sets.get(pid) else Set())
                    .filter(s =>
                      books.contains(s.book) and (s.chapter == CORE or held.contains(s.chapter)))
    match p.tighten {
      | Unordered =>
        if (not(readers.exists(r => r.subseteq(held)))) Set()
        else present.fold(Set(), (out, a) => out.union(
          present.filter(b => and {
            a != b,
            a.value != b.value,
            not(outranks(m.shelf, a, b)),
            not(outranks(m.shelf, b, a)),
            placesMeet(m, a, b),
            not(present.exists(c => settles(m, c, a, b))),
          }).map(b => finding("P4", "set-clash", pid, [name]))))
      | _ => Set()
    }

  // A declaration under which a rule binds that reads a parameter with `default: null`
  // and no value in force for it, read for no file.
  pure def valueUnset(m: Model, name: str, d: Declaration): Set[Finding] =
    m.rules.keys()
      .filter(r => has(m, ruleKey(r)) and binds(m.shelf, d, r, at(m, ruleKey(r))))
      .fold(
        Set(),
        (out, r) =>
          out.union(
            m.rules.get(r).params.filter(pid =>
              m.parameters.keys().contains(pid)
                and m.parameters.get(pid).default.size() == 0
                and inForce(
                  m.shelf,
                  m.concepts,
                  m.parameters.get(pid),
                  if (m.sets.keys().contains(pid)) m.sets.get(pid)
                    .filter(s => declarationBooks(m.shelf, d).contains(s.book))
                    else Set(),
                  conditions(m.shelf, at(m, ruleKey(r))),
                  holds(m.shelf, d),
                  Set())
                  .size()
                  == 0)
              .map(pid => finding("P4", "value-unset", name, [r, pid]))))

  // A `tightens` target lies where the rule sees it.
  pure def tightensOutsideScope(m: Model): Set[Finding] =
    m.rules.keys().filter(r => has(m, ruleKey(r))).fold(Set(), (out, r) =>
      out.union(
        m.rules.get(r).tightens.filter(s =>
          has(m, ruleKey(s)) and not(seesPlace(m.shelf, at(m, ruleKey(r)), at(m, ruleKey(s)))))
          .map(s =>
            placeFinding(
              "A2",
              "tightens-outside-scope",
              r,
              [s],
              at(m, ruleKey(r)),
              at(m, ruleKey(s))))))

  // A note: an override, turning a rule off or lowering it,
  // of a rule the declaration would not bind anyway, with no rule and no chapter turned off.
  pure def overrideBindsNothing(m: Model, name: str, d: Declaration): Set[Finding] =
    d.offs.union(d.lowers)
      .filter(o =>
        m.rules.keys().contains(o._2)
          and has(m, ruleKey(o._2))
          and at(m, ruleKey(o._2)).book == o._1)
      .filter(o =>
        not(
          binds(
            m.shelf,
            d.with("offs", Set()).with("offChapters", Set()),
            o._2,
            at(m, ruleKey(o._2)))))
      .map(o => finding("A2", "override-binds-nothing", name, [o._2]))

  // An override of a rule whose home is a chapter of its book the declaration turns off:
  // the chapter's override holds it already.
  pure def overrideInOffChapter(m: Model, name: str, d: Declaration): Set[Finding] =
    d.offs.union(d.lowers)
      .filter(o => has(m, ruleKey(o._2)) and at(m, ruleKey(o._2)).book == o._1
                   and d.offChapters.contains((o._1, at(m, ruleKey(o._2)).home)))
      .map(o => finding("R0", "override-in-off-chapter", name, [o._2]))
}
