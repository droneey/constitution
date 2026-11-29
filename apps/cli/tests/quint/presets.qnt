// The preset generation of `apps/cli` (local/ontology/v9/CLI-PRESETS-DESIGN.md, option B, ownership computed):
// what `presets write` and `presets check` do to a project's files. The model's answer (`listUnitFiles` with its
// `files` and `declined`, `checkDeclaration`) is an oracle here, a pure function of the inputs; the spec is the CLI's
// part around it. Choices the design leaves open are in NOTES.md.
module presets {
  // A folder of the project, from its root; "" is the root. A unit, its `presets.gen/` and its root files lie there.
  type Loc = str
  // A file inside a `presets.gen/` folder, named from that folder.
  type Name = str
  type Path = { loc: Loc, name: Name }
  // A root file: the folder it lies in, and its name there.
  type RootKey = (Loc, str)

  // Why: a generated text is abstract. `tree` is what it parses to: a map of leaves `m` and a list `l`. `layout` is
  // every byte beyond the tree; the rendering's is 0, and a negative layout is a text that does not parse.
  type Tree = { m: str -> int, l: List[int] }
  type Text = { tree: Tree, layout: int }
  type Folder = Name -> Text

  // A root file, in every format at once: its scalar leaves `m` (a keyed item's fields are leaves `<key>.<field>`;
  // a whole text is the leaf ""), and one list `l` (a map file's import line, or a lines file's lines), which the
  // project may have given another shape (`isList` false). `layout` is every byte outside the owned spans, which a
  // splice keeps; `isEditable` false is a file no splice can edit (an alias, an inline table to change).
  type RootFile = { exists: bool, ok: bool, isEditable: bool, m: str -> int, l: List[int], isList: bool, layout: int }

  // A declaration's content, as far as the CLI sees it: a good one (two variants; 2 sets one leaf more), or one that
  // gives a finding, a generated path leaving `presets.gen`, a `!default` under `presets.gen`, a null in TOML, a root
  // key inside `presets.gen`, or a book key on `.tmp/`.
  type Content = Good(int) | Failing | Escaping | DefaultTagged | NullInToml | RootInside | TempNamed
  // `data`: the folders its globs cover, each with all below it; only folders below its own. `paths`: the chapters
  // that name its root files, by path relative to its folder. `offs`: the rules it turns `off`.
  type Declaration = { content: Content, data: Set[Loc], books: Set[str], paths: Set[str], offs: Set[str] }

  type GenOp = { loc: Loc, name: Name, text: Text, isRemove: bool }
  type Op = Gen(GenOp) | Root({ unit: Loc, key: RootKey, f: RootFile })

  // The project's files. `links`: `presets.gen` folders that are symlinks out of the project; `rootLinks`: root
  // files that are symlinks. `ign`: files git ignores inside the `presets.gen` folders.
  type Project = {
    decls: Loc -> Declaration,
    library: str -> int,
    gen: Loc -> Folder,
    roots: RootKey -> RootFile,
    links: Set[Loc],
    rootLinks: Set[RootKey],
    ign: Set[(Loc, Name)],
  }

  // The model's answer for one unit: its `presets.gen` entries, and per root path `B` (scalar leaves and list
  // items), `D`, and `X`, what the books would write with no rule `off`.
  type Entry = { tree: Tree, isDefault: bool, isRenderable: bool }
  type Owned = { b: str -> int, bl: List[int], d: str -> int }
  type UnitFiles = { gen: Name -> Entry, owned: str -> Owned, declined: str -> Owned, rootInside: bool }

  // One root file's plan: its unit, its path from the unit, its key, `B`, `D`, and `X` (its scalars `x`, its items
  // `xl`).
  type Ownership = { unit: Loc, rel: str, key: RootKey, b: str -> int, bl: List[int], d: str -> int, x: str -> int, xl: List[int] }

  type Code = NotAProject | BookNotFound | Findings | PathWrittenTwice | PathOutside | Unrenderable
            | DefaultUnderPresets | RootFileUnreadable | RootFileUneditable

  type Generation = {
    refusal: Set[Code],
    units: Set[Loc],
    synced: Set[Loc],
    expected: Loc -> Folder,
    plans: Set[Ownership],
  }

  type Kind = Changed | Missing | Extra | Overwrite | Order | Declined | Default
  type Difference = { loc: Loc, name: Name, kind: Kind, leaves: Set[str] }
  type Answer = { refusal: Set[Code], differences: Set[Difference] }
  type Report = { overwritten: Set[(RootKey, str)], left: Set[(RootKey, str)] }
  // §4's protocol: generated files, then root files, each through `.tmp/`; then removals.
  type Steps = { s1: Set[Op], s2: Set[Op], s3: Set[Op] }

  pure val ROOT: Loc = ""
  pure val LOCS: Set[Loc] = Set("", "a", "a/b", "fx")
  pure val ANCESTORS: Loc -> Set[Loc] = Map("" -> Set(), "a" -> Set(""), "a/b" -> Set("", "a"), "fx" -> Set(""))
  pure val BELOW: Loc -> Set[Loc] = Map("" -> Set("a", "a/b", "fx"), "a" -> Set("a/b"), "a/b" -> Set(), "fx" -> Set())
  pure val DEPTH: Loc -> int = Map("" -> 0, "a" -> 1, "fx" -> 1, "a/b" -> 2)
  pure val LISTING: List[Loc] = ["", "a", "a/b", "fx"]
  // Root paths from a unit: a map file (an import line list, a keyed item `core`), a lines file, a text file; and,
  // from the root unit only, a map file below its folder, in `a`.
  pure val RELS: Set[str] = Set("m", "l", "x", "a/m2")
  pure def relsOf(u: Loc): Set[str] = if (u == ROOT) RELS else RELS.exclude(Set("a/m2"))
  pure def at(u: Loc, rel: str): RootKey = if (rel == "a/m2") ("a", "m2") else (u, rel)
  pure val ROOT_KEYS: Set[RootKey] = LOCS.fold(Set(("a", "m2")), (acc, l) => acc.union(Set((l, "m"), (l, "l"), (l, "x"))))
  // The rules a declaration can turn `off`: `r3` sets `k3` and the import item 9; `rx` writes the text file `x`;
  // `rl` the line 5.
  pure val RULES: Set[str] = Set("r3", "rx", "rl")
  pure val OUTSIDE: Set[Name] = Set("../x")
  // The one temp name the model needs: every `.tmp/<random>` is alike to the spec.
  pure val TEMP: Name = ".tmp/1"
  // A declaration and a `presets.gen` placed inside a synced folder: that folder's files, never units (Q#12).
  pure val NESTED: Set[Name] = Set("x/constitution.yaml", "x/.droneey/constitution/presets.gen/t1")
  pure val NO_ROOT: RootFile = { exists: false, ok: true, isEditable: true, m: Map(), l: [], isList: true, layout: 0 }
  pure val NOTHING: Owned = { b: Map(), bl: [], d: Map() }

  pure def tree(m: str -> int, l: List[int]): Tree = { m: m, l: l }
  pure def rendered(t: Tree): Text = { tree: t, layout: 0 }
  pure def lookup(f: Folder, n: Name): Set[Text] = if (f.keys().contains(n)) Set(f.get(n)) else Set()
  pure def reverse(l: List[Loc]): List[Loc] = l.foldl([], (acc, x) => [x].concat(acc))
  pure def without(m: str -> int, ks: Set[str]): str -> int = m.keys().exclude(ks).mapBy(k => m.get(k))
  // `b` over `a`.
  pure def merge(a: str -> int, b: str -> int): str -> int =
    a.keys().union(b.keys()).mapBy(k => if (b.keys().contains(k)) b.get(k) else a.get(k))
  pure def has(m: str -> int, k: str): bool = m.keys().contains(k)
  pure def holds(l: List[int], x: int): bool = l.indices().exists(i => l[i] == x)
  pure def values(l: List[int]): Set[int] = l.indices().map(i => l[i])
  pure def indexOf(l: List[int], x: int): int = l.indices().filter(i => l[i] == x).fold(l.length(), (m, i) => if (i < m) i else m)
  pure def insertAt(l: List[int], i: int, x: int): List[int] = l.slice(0, i).append(x).concat(l.slice(i, l.length()))
  pure def count(l: List[int], x: int): int = l.indices().filter(i => l[i] == x).size()

  // ---- Units and synced folders ----

  pure def selfAndAncestors(l: Loc): Set[Loc] = ANCESTORS.get(l).union(Set(l))

  pure def isCovered(p: Project, us: Set[Loc], l: Loc): bool =
    us.exists(e => ANCESTORS.get(l).contains(e)
                   and p.decls.get(e).data.exists(x => selfAndAncestors(l).contains(x)))

  pure def unitsOf(p: Project, listing: List[Loc]): Set[Loc] =
    range(0, 3).foldl(Set(), (us, d) =>
      listing.foldl(us, (acc, l) =>
        if (DEPTH.get(l) == d and p.decls.keys().contains(l) and not(isCovered(p, acc, l))) acc.union(Set(l))
        else acc))

  // A folder's files as the CLI reads them: from the disk, minus those git ignores, except its own: the files it
  // generates and `.tmp/` (Quint D1, D4).
  pure def visible(p: Project, l: Loc, mine: Set[Name]): Folder =
    p.gen.get(l).keys().filter(n => mine.contains(n) or not(p.ign.contains((l, n)))).mapBy(n => p.gen.get(l).get(n))

  // Former units: a listed `presets.gen` (a file git lists) with no declaration beside it, outside `data`.
  pure def syncedOf(p: Project, us: Set[Loc]): Set[Loc] =
    us.union(LOCS.filter(l => not(p.decls.keys().contains(l)) and visible(p, l, Set()).keys().size() > 0
                              and not(isCovered(p, us, l))))

  pure def declaredBooks(p: Project, us: Set[Loc]): Set[str] = us.fold(Set(), (acc, u) => acc.union(p.decls.get(u).books))

  // ---- The oracle: the model's `listUnitFiles`, with `files` and `declined` ----

  pure def entry(t: Tree): Entry = { tree: t, isDefault: false, isRenderable: true }
  pure def contentNumber(c: Content): int = match c { | Good(n) => n | _ => 1 }

  pure def gooded(d: Declaration, books: str -> int, n: int): Name -> Entry =
    val c = contentNumber(d.content)
    val v = books.get("std")
    val g1 = Map("t1" -> entry(tree(Map("v" -> v, "c" -> c, "n" -> n), [])))
    val g2 = if (v == 1) g1.put("t2", entry(tree(Map("c" -> c), []))) else g1
    val g3 = if (c == 2) g2.put("t3", entry(tree(Map(), [v, c]))) else g2
    if (d.books.contains("x")) g3.put("tx", entry(tree(Map("x" -> books.get("x")), []))) else g3

  // Per root path, with the rules in `on` turned on:
  // - `m`: `k1` (the book's version); `k4` with book 1 only, so a bump makes it a tail; content 2 also sets `k2`, a
  //   `!default` too; `r3` sets `k3`; the keyed item `core`, its field `f`; the import list `[v]`, `r3` adding 9;
  //   `s` is a `!default`.
  // - `l`: lines `[1, 2]` with book 1, `[2, 3]` with book 2; `rl` adds 5.
  // - `x`: a whole text, which only `rx` writes.
  // - `a/m2`: `k1`.
  pure def ownedOf(rel: str, c: int, v: int, on: Set[str]): Owned =
    if (rel == "m")
      {
        b: Map("k1" -> v, "core.f" -> v)
          .keys().union(if (v == 1) Set("k4") else Set()).union(if (c == 2) Set("k2") else Set()).union(if (on.contains("r3")) Set("k3") else Set())
          .mapBy(k => if (k == "k1" or k == "core.f") v else 1),
        bl: if (on.contains("r3")) [v, 9] else [v],
        d: Map("s" -> 0, "k2" -> 5),
      }
    else if (rel == "l") { b: Map(), bl: (if (v == 1) [1, 2] else [2, 3]).concat(if (on.contains("rl")) [5] else []), d: Map() }
    else if (rel == "x") (if (on.contains("rx")) { b: Map("" -> v), bl: [], d: Map() } else NOTHING)
    else { b: Map("k1" -> v), bl: [], d: Map() }

  pure def isEmpty(o: Owned): bool = o.b.keys().size() == 0 and o.bl.length() == 0 and o.d.keys().size() == 0

  pure def unitFiles(p: Project, us: Set[Loc], books: str -> int, u: Loc): UnitFiles =
    val d = p.decls.get(u)
    val c = contentNumber(d.content)
    val v = books.get("std")
    val g = gooded(d, books, us.size())
    val rels = d.paths.intersect(relsOf(u))
    {
      gen: match d.content {
        | Escaping => g.put("../x", entry(tree(Map(), [])))
        | DefaultTagged => g.put("t1", g.get("t1").with("isDefault", true))
        | NullInToml => g.put("t1", g.get("t1").with("isRenderable", false))
        | TempNamed => g.put(TEMP, entry(tree(Map(), [])))
        | _ => g
      },
      owned: rels.filter(rel => not(isEmpty(ownedOf(rel, c, v, RULES.exclude(d.offs))))).mapBy(rel => ownedOf(rel, c, v, RULES.exclude(d.offs))),
      declined: rels.filter(rel => not(isEmpty(ownedOf(rel, c, v, RULES)))).mapBy(rel => ownedOf(rel, c, v, RULES)),
      rootInside: d.content == RootInside,
    }

  // Plans for every root path in `files` or `declined`.
  pure def plansOf(f: UnitFiles, u: Loc): Set[Ownership] =
    f.owned.keys().union(f.declined.keys()).map(rel =>
      val o = if (f.owned.keys().contains(rel)) f.owned.get(rel) else NOTHING
      val x = if (f.declined.keys().contains(rel)) f.declined.get(rel) else NOTHING
      { unit: u, rel: rel, key: at(u, rel), b: o.b, bl: o.bl, d: o.d, x: x.b, xl: x.bl })

  // ---- Root files: RootFilePlan.target (§2's table) ----

  pure def declinedOf(o: Ownership): Set[str] = o.x.keys().exclude(o.b.keys()).exclude(o.d.keys())
  pure def declinedItems(o: Ownership): Set[int] = values(o.xl).exclude(values(o.bl))
  pure def defaultsOf(o: Ownership): str -> int = without(o.d, o.b.keys())
  pure def isOther(t: RootFile, o: Ownership, k: str): bool = has(t.m, k) and t.m.get(k) != o.b.get(k)
  pure def atX(t: RootFile, o: Ownership, k: str): bool = has(t.m, k) and t.m.get(k) == o.x.get(k)
  // The project gave the owned list another shape (V#5).
  pure def isShapeClash(t: RootFile, o: Ownership): bool = t.exists and not(t.isList) and o.bl.length() > 0

  // Owned items keep the books' order: the first occurrence of each that keeps the order stays (B2).
  pure def keepInOrder(l: List[int], b: List[int]): List[int] =
    l.foldl({ next: 0, kept: Set(), out: [] }, (s, x) =>
      if (not(holds(b, x))) s.with("out", s.out.append(x))
      else if (indexOf(b, x) >= s.next and not(s.kept.contains(x)))
        { next: indexOf(b, x) + 1, kept: s.kept.union(Set(x)), out: s.out.append(x) }
      else s).out

  // A missing owned item goes right after the nearest preceding owned item, else right before the nearest
  // following one, else at the start (V#4).
  pure def insertMissing(l: List[int], b: List[int]): List[int] =
    range(0, b.length()).foldl(l, (acc, j) =>
      if (holds(acc, b[j])) acc
      else if (j > 0) insertAt(acc, indexOf(acc, b[j - 1]) + 1, b[j])
      else
        val after = range(1, b.length()).select(i => holds(acc, b[i]))
        if (after.length() > 0) insertAt(acc, indexOf(acc, b[after[0]]), b[j]) else [b[j]].concat(acc))

  pure def listTarget(t: RootFile, o: Ownership): List[int] =
    if (isShapeClash(t, o)) o.bl
    else if (not(t.isList)) t.l
    else insertMissing(keepInOrder(t.l.select(x => not(declinedItems(o).contains(x))), o.bl), o.bl)

  pure def rootTarget(t: RootFile, o: Ownership): { f: RootFile, overwritten: Set[str], left: Set[str] } =
    if (not(t.exists))
      if (o.b.keys().size() == 0 and o.bl.length() == 0 and defaultsOf(o).keys().size() == 0) { f: t, overwritten: Set(), left: Set() }
      else { f: NO_ROOT.with("exists", true).with("m", merge(defaultsOf(o), o.b)).with("l", o.bl), overwritten: Set(), left: Set() }
    else if (not(t.ok)) { f: t, overwritten: Set(), left: Set() }
    else
      val removed = declinedOf(o).filter(k => atX(t, o, k))
      val m1 = without(merge(t.m, o.b), removed)
      {
        f: t.with("m", merge(defaultsOf(o), m1)).with("l", listTarget(t, o)).with("isList", t.isList or isShapeClash(t, o)),
        overwritten: o.b.keys().filter(k => isOther(t, o, k)).union(if (isShapeClash(t, o)) Set("[]") else Set()),
        left: declinedOf(o).filter(k => has(t.m, k) and not(atX(t, o, k))),
      }

  // ---- GenerationPlan.of and the shared step `generate` ----

  pure def planRefusal(p: Project, us: Set[Loc], synced: Set[Loc], files: Loc -> UnitFiles, plans: Set[Ownership]): Set[Code] =
    val entries = files.keys().fold(Set(), (acc, u) => acc.union(files.get(u).gen.keys().map(n => files.get(u).gen.get(n))))
    val names = files.keys().fold(Set(), (acc, u) => acc.union(files.get(u).gen.keys()))
    val outside = synced.intersect(p.links).size() > 0 or names.intersect(OUTSIDE).size() > 0
                  or files.keys().exists(u => files.get(u).rootInside)
                  or plans.exists(o => isCovered(p, us, o.key._1) or p.rootLinks.contains(o.key))
    val unreadable = plans.exists(o => p.roots.get(o.key).exists and not(p.roots.get(o.key).ok))
    val uneditable = plans.exists(o => p.roots.get(o.key).exists and p.roots.get(o.key).ok and not(p.roots.get(o.key).isEditable)
                                       and rootTarget(p.roots.get(o.key), o).f != p.roots.get(o.key))
    Set()
      .union(if (outside) Set(PathOutside) else Set())
      .union(if (names.contains(TEMP)) Set(PathWrittenTwice) else Set())
      .union(if (entries.exists(e => e.isDefault)) Set(DefaultUnderPresets) else Set())
      .union(if (entries.exists(e => not(e.isRenderable))) Set(Unrenderable) else Set())
      .union(if (unreadable) Set(RootFileUnreadable) else Set())
      .union(if (uneditable) Set(RootFileUneditable) else Set())

  pure def generatedFolder(f: UnitFiles): Folder = f.gen.keys().mapBy(n => rendered(f.gen.get(n).tree))

  pure def refused(us: Set[Loc], synced: Set[Loc], refusal: Set[Code]): Generation =
    { refusal: refusal, units: us, synced: synced, expected: Map(), plans: Set() }

  pure def planned(p: Project, us: Set[Loc], synced: Set[Loc], books: str -> int): Generation =
    val files = us.mapBy(u => unitFiles(p, us, books, u))
    val plans = us.fold(Set(), (acc, u) => acc.union(plansOf(files.get(u), u)))
    val refusal = planRefusal(p, us, synced, files, plans)
    if (refusal.size() > 0) refused(us, synced, refusal)
    else {
      refusal: Set(),
      units: us,
      synced: synced,
      expected: synced.mapBy(l => if (us.contains(l)) generatedFolder(files.get(l)) else Map()),
      plans: plans,
    }

  pure def generate(p: Project, listing: List[Loc]): Generation =
    val us = unitsOf(p, listing)
    val synced = syncedOf(p, us)
    val declared = declaredBooks(p, us)
    if (not(p.decls.keys().contains(ROOT))) refused(us, synced, Set(NotAProject))
    else if (declared.exclude(p.library.keys()).size() > 0) refused(us, synced, Set(BookNotFound))
    else if (us.exists(u => p.decls.get(u).content == Failing)) refused(us, synced, Set(Findings))
    else planned(p, us, synced, declared.mapBy(b => p.library.get(b)))

  pure def generationOf(p: Project): Generation = generate(p, LISTING)
  pure def isRefused(g: Generation): bool = g.refusal.size() > 0
  pure def planAt(g: Generation, k: RootKey): Set[Ownership] = g.plans.filter(o => o.key == k)

  // ---- write: Protocol.steps and the runner ----

  pure def genApply(f: Folder, o: GenOp): Folder =
    if (o.isRemove) f.keys().exclude(Set(o.name)).mapBy(n => f.get(n)) else f.put(o.name, o.text)

  pure def applyOp(p: Project, o: Op): Project = match o {
    | Gen(x) => p.with("gen", p.gen.put(x.loc, genApply(p.gen.get(x.loc), x)))
    | Root(x) => p.with("roots", p.roots.put(x.key, x.f))
  }
  pure def applyOps(p: Project, ops: Set[Op]): Project = ops.fold(p, applyOp)

  pure def opPath(o: Op): (Loc, Name) = match o {
    | Gen(x) => (x.loc, x.name)
    | Root(x) => x.key
  }
  pure def isWriteOp(o: Op): bool = match o { | Gen(x) => not(x.isRemove) | _ => true }

  pure def toFolder(have: Folder, want: Folder, l: Loc, names: Set[Name]): Set[Op] =
    names.filter(n => lookup(have, n) != lookup(want, n))
      .map(n => if (want.keys().contains(n)) Gen({ loc: l, name: n, text: want.get(n), isRemove: false })
                else Gen({ loc: l, name: n, text: have.get(n), isRemove: true }))

  pure def rootOps(p: Project, g: Generation): Set[Op] =
    g.plans.fold(Set(), (acc, o) =>
      val t = rootTarget(p.roots.get(o.key), o).f
      if (t != p.roots.get(o.key)) acc.union(Set(Root({ unit: o.unit, key: o.key, f: t }))) else acc)

  // A synced folder as `write` sees it.
  pure def haveOf(p: Project, g: Generation, l: Loc): Folder = visible(p, l, g.expected.get(l).keys().union(Set(TEMP)))

  pure def stepsOf(p: Project, g: Generation): Steps =
    if (isRefused(g)) { s1: Set(), s2: Set(), s3: Set() }
    else {
      s1: g.synced.fold(Set(), (acc, l) => acc.union(toFolder(haveOf(p, g, l), g.expected.get(l), l, g.expected.get(l).keys()))),
      s2: rootOps(p, g),
      s3: g.synced.fold(Set(), (acc, l) =>
            acc.union(toFolder(haveOf(p, g, l), g.expected.get(l), l, haveOf(p, g, l).keys().exclude(g.expected.get(l).keys())))),
    }

  pure def plan(p: Project, g: Generation): Set[Op] =
    val s = stepsOf(p, g)
    s.s1.union(s.s2).union(s.s3)

  pure def writeOf(p: Project): Project =
    val g = generationOf(p)
    if (isRefused(g)) p else applyOps(p, plan(p, g))

  pure def reportOf(p: Project): Report =
    val g = generationOf(p)
    if (isRefused(g)) { overwritten: Set(), left: Set() }
    else g.plans.fold({ overwritten: Set(), left: Set() }, (r, o) =>
      val t = rootTarget(p.roots.get(o.key), o)
      { overwritten: r.overwritten.union(t.overwritten.map(k => (o.key, k))), left: r.left.union(t.left.map(k => (o.key, k))) })

  // A crash inside `write`: every step before `phase` done, `chosen` of step `phase` done, and each write of that
  // step in `temps` left as its temp file in its unit's `.tmp/`.
  pure def stepOps(s: Steps, phase: int): Set[Op] = if (phase == 1) s.s1 else if (phase == 2) s.s2 else s.s3
  pure def tempOf(o: Op): Op = match o {
    | Gen(x) => Gen({ loc: x.loc, name: TEMP, text: x.text, isRemove: false })
    | Root(x) => Gen({ loc: x.unit, name: TEMP, text: rendered(tree(x.f.m, x.f.l)), isRemove: false })
  }
  pure def crashed(p: Project, phase: int, chosen: Set[Op], temps: Set[Op]): Project =
    val s = stepsOf(p, generationOf(p))
    val before = range(1, phase).foldl(p, (q, i) => applyOps(q, stepOps(s, i)))
    val now = applyOps(before, chosen.intersect(stepOps(s, phase)))
    applyOps(now, temps.intersect(stepOps(s, phase)).exclude(chosen).filter(isWriteOp).map(tempOf))

  // A concurrent edit of op `o`'s file between its read and its rename (V#8): the runner sees the change, stops,
  // and the file keeps the person's text.
  pure def concurrentText(p: Project, o: Op): Op = match o {
    | Gen(x) => Gen(x.with("text", { tree: tree(Map("edit" -> 1), []), layout: 0 }).with("isRemove", false))
    | Root(x) => Root(x.with("f", p.roots.get(x.key).with("exists", true).with("m", p.roots.get(x.key).m.put("p", 9))))
  }
  pure def changedDuringWrite(p: Project, phase: int, chosen: Set[Op], o: Op): Project =
    applyOp(crashed(p, phase, chosen.exclude(Set(o)), Set()), concurrentText(p, o))

  // ---- check: Tree.differences and RootFilePlan.differences ----

  pure def treeLeaves(a: Tree, b: Tree): Set[str] =
    a.m.keys().union(b.m.keys())
      .filter(k => not(has(a.m, k) and has(b.m, k) and a.m.get(k) == b.m.get(k)))
      .union(if (a.l != b.l) Set("[]") else Set())

  pure def leavesOf(want: Text, have: Text): Set[str] =
    if (want.layout < 0 or have.layout < 0) Set() else treeLeaves(want.tree, have.tree)

  pure def compare(l: Loc, want: Folder, have: Folder): Set[Difference] =
    want.keys().union(have.keys()).fold(Set(), (acc, n) =>
      if (not(have.keys().contains(n))) acc.union(Set({ loc: l, name: n, kind: Missing, leaves: Set() }))
      else if (not(want.keys().contains(n))) acc.union(Set({ loc: l, name: n, kind: Extra, leaves: Set() }))
      else if (have.get(n) == want.get(n)) acc
      else acc.union(Set({ loc: l, name: n, kind: Changed, leaves: leavesOf(want.get(n), have.get(n)) })))

  pure def one(k: RootKey, kind: Kind, leaves: Set[str]): Set[Difference] =
    if (leaves.size() > 0) Set({ loc: k._1, name: k._2, kind: kind, leaves: leaves }) else Set()

  // §2's kinds: `missing`, `overwrite` (any other value or shape), `order`, `declined`, `default`.
  pure def listKind(t: RootFile, o: Ownership): Kind =
    if (values(o.bl).exists(x => not(holds(t.l, x)))) Missing
    else if (declinedItems(o).exists(x => holds(t.l, x))) Declined
    else Order
  pure def rootDifferences(t: RootFile, o: Ownership): Set[Difference] =
    if (not(t.exists)) one(o.key, Missing, o.b.keys().union(if (o.bl.length() > 0) Set("[]") else Set())).union(one(o.key, Default, defaultsOf(o).keys()))
    else if (not(t.ok)) Set()
    else
      one(o.key, Overwrite, o.b.keys().filter(k => isOther(t, o, k)).union(if (isShapeClash(t, o)) Set("[]") else Set()))
        .union(one(o.key, Missing, o.b.keys().filter(k => not(has(t.m, k)))))
        .union(if (not(isShapeClash(t, o)) and t.isList and listTarget(t, o) != t.l) one(o.key, listKind(t, o), Set("[]")) else Set())
        .union(one(o.key, Declined, declinedOf(o).filter(k => atX(t, o, k))))
        .union(one(o.key, Default, defaultsOf(o).keys().filter(k => not(has(t.m, k)))))

  pure def differencesOf(p: Project): Set[Difference] =
    val g = generationOf(p)
    if (isRefused(g)) Set()
    else g.synced.fold(Set(), (acc, l) => acc.union(compare(l, g.expected.get(l), haveOf(p, g, l))))
      .union(g.plans.fold(Set(), (acc, o) => acc.union(rootDifferences(p.roots.get(o.key), o))))

  pure def checkOf(p: Project): Answer = { refusal: generationOf(p).refusal, differences: differencesOf(p) }

  pure def exitCode(a: Answer): int =
    if (a.refusal.contains(NotAProject)) 2 else if (a.refusal.size() > 0 or a.differences.size() > 0) 1 else 0

  // ---- Independent readings, for the invariants ----

  pure def isSubsequence(req: List[int], have: List[int]): bool =
    have.indices().powerset().exists(s =>
      s.size() == req.length() and s.forall(j => have[j] == req[s.filter(i => i < j).size()]))

  pure def projectItems(l: List[int], owned: Set[int]): List[int] = l.select(x => not(owned.contains(x)))
}
