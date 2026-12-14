// The project as a state machine: `write`, `check`, a crash at any point of `write`'s protocol,
// a concurrent edit before a rename, and a person, a pull or a tool changing any file or input.
// Every invariant of the design is a state invariant here; a step property reads `prev`,
// the state before the last action, and `last`, that action.
// Ghost variables remember what no file does, for the witnesses only:
// the leaves and values a `B` ever set (`everB`).
// The traces are for the CLI's domain to replay (tests/proofs/quint-traces.test.ts):
// `plans` holds the root-file plans the last action read.
module mbt_presets {
  import presets.* from "./presets"

  type Event = Init | Write | Check | Crash(int) | ChangedDuringWrite((Loc, Name))
             | EditDecl(Loc)
             | ToggleRule({ loc: Loc, rule: str })
             | AddUnit(Loc)
             | RemoveUnit(Loc)
             | DropChapter((Loc, str))
             | EditLibrary((Loc, str))
             | EditGen(Path) | AddGen(Path) | RemoveGen(Path) | AddIgnored(Path)
             | EditRoot({ key: RootKey, leaf: str })
             | EditRootText(RootKey)
             | LinkRoot(RootKey)
             | Link(Loc)

  var project: Project
  var prev: Project
  var last: Event
  var ops: Set[Op]
  var answer: Answer
  var report: Report
  var everB: Set[(RootKey, str, int)]
  var everItems: Set[(RootKey, int)]
  var plans: Set[Ownership]

  pure val GOOD: Set[Content] = Set(Good(1), Good(2))
  pure val BAD: Set[Content] = Set(Failing, Misspelled, Escaping, NullInToml, RootInside, TempNamed)
  pure val BOOK_SETS: Set[Set[str]] = Set(Set("std"), Set("std", "x"))
  // `c` and the keyed item `kk`'s field `p` are leaves of `t1` too,
  // so a project's `c` or `kk.p` in `m` shadows it.
  pure val LEAVES: Set[str] = Set(
    "k1",
    "k2",
    "k3",
    "k4",
    "p",
    "c",
    "core.f",
    "core.p",
    "kk.f",
    "kk.p",
    "")
  pure val LISTS: Set[List[int]] =
    Set(
      [],
      [7],
      [1, 2],
      [2, 1],
      [1, 7, 2],
      [7, 2, 3],
      [1, 2, 1],
      [3, 7, 1],
      [2, 8, 3, 1],
      [8, 1, 1, 7],
      [7, 8],
      [1, 9, 7],
      [5, 7, 1])
  pure val ADD_NAMES: Set[Name] = Set("h", "t1", "t2", "t3", TEMP).union(NESTED)
  pure val JUNK: Text = rendered(tree(Map("h" -> 1), []))
  pure val GOLDEN: Folder = Map("t1" -> rendered(tree(Map("v" -> 9), [])))
  pure val NO_ANSWER: Answer = { refusal: Set(), differences: Set() }
  pure val NO_REPORT: Report = { overwritten: Set(), left: Set(), ran: Set(), failed: Set() }
  pure val HOOKS: Set[Hook] = Set(NoHook, Passes, Fails)

  // Why: a bad content or an unknown book refuses the whole write, so they are drawn rarely,
  // or most states would be refusals.
  pure def declOf(
    l: Loc,
    roll: int,
    good: Content,
    bad: Content,
    excluded: Set[Loc],
    books: Set[str],
    paths: Set[str],
    offs: Set[str],
    hook: Hook): Declaration =
    {
      content: if (roll <= 8) good else bad,
      exclude: excluded.intersect(BELOW.get(l)),
      books: if (roll == 10) Set("std", "y") else books,
      paths: paths.intersect(relsOf(l)),
      offs: offs,
      hook: hook,
    }

  pure def bEntries(p: Project): Set[(RootKey, str, int)] =
    val g = generationOf(p)
    if (isRefused(g)) Set()
      else g.plans.fold(Set(), (acc, o) => acc.union(o.b.keys().map(x => (o.key, x, o.b.get(x)))))
  pure def bItems(p: Project): Set[(RootKey, int)] =
    val g = generationOf(p)
    if (isRefused(g)) Set()
      else g.plans.fold(Set(), (acc, o) => acc.union(values(o.bl).map(x => (o.key, x))))

  action become(p: Project, e: Event, o: Set[Op], a: Answer, r: Report): bool = all {
    prev' = project,
    project' = p,
    last' = e,
    ops' = o,
    answer' = a,
    report' = r,
    everB' = everB.union(bEntries(project)),
    everItems' = everItems.union(bItems(project)),
    plans' = g.plans,
  }

  val g = generationOf(project)
  val gPrev = generationOf(prev)

  action init = {
    nondet hasA = Set(true, false).oneOf()
    nondet hasB = Set(true, false).oneOf()
    nondet staleB = Set(true, false).oneOf()
    nondet rootExclude = Set(Set("fx"), Set("fx", "a/b")).oneOf()
    nondet rootPaths = Set(Set("m", "l", "x"), Set("m", "l", "x", "a/m2")).oneOf()
    nondet rootOffs = RULES.powerset().oneOf()
    nondet rootHook = HOOKS.oneOf()
    nondet vals = LEAVES.setOfMaps(0.to(2)).oneOf()
    nondet leafSets = ROOT_KEYS.setOfMaps(LEAVES.powerset()).oneOf()
    nondet present = ROOT_KEYS.setOfMaps(Set(true, false)).oneOf()
    nondet lists = ROOT_KEYS.setOfMaps(LISTS).oneOf()
    val decls0 = Map(
      "" -> {
        content: Good(1),
        exclude: rootExclude,
        books: Set("std"),
        paths: rootPaths,
        offs: rootOffs,
        hook: rootHook,
      },
      "fx" -> {
        content: Failing,
        exclude: Set(),
        books: Set("y"),
        paths: Set("m"),
        offs: Set(),
        hook: NoHook,
      },
    )
    val decls1 = if (hasA) decls0.put(
      "a",
      {
        content: Good(2),
        exclude: Set(),
        books: Set("std", "x"),
        paths: Set("m", "l", "x"),
        offs: Set(),
        hook: Passes,
      })
      else decls0
    val decls2 = if (hasB) decls1.put(
      "a/b",
      {
        content: Good(1),
        exclude: Set(),
        books: Set("std"),
        paths: Set("m", "l"),
        offs: Set("rl"),
        hook: NoHook,
      })
      else decls1
    val p = {
      decls: decls2,
      library: LOCS.mapBy(l => Map("std" -> 1, "x" -> 1)),
      gen: LOCS.mapBy(l => if (l == "fx" or (l == "a/b" and staleB)) GOLDEN else Map()),
      roots: ROOT_KEYS.mapBy(k =>
        if (present.get(k)) NO_ROOT.with("exists", true)
          .with("m", leafSets.get(k).mapBy(x => vals.get(x)))
          .with("l", lists.get(k))
        else NO_ROOT),
      links: Set(),
      rootLinks: Set(),
      ign: Set(),
    }
    all {
      project' = p, prev' = p, last' = Init, ops' = Set(), answer' = NO_ANSWER, report' = NO_REPORT,
      everB' = Set(), everItems' = Set(), plans' = Set(),
    }
  }

  // ---- The CLI ----

  val steps = stepsOf(project, g)
  val allOps = steps.s1.union(steps.s2).union(steps.s3)

  action write = become(writeOf(project), Write, allOps, answer, reportOf(project))

  action check = become(project, Check, Set(), checkOf(project), report)

  action crash = {
    nondet phase = 1.to(3).oneOf()
    nondet chosen = stepOps(steps, phase).powerset().oneOf()
    nondet temps = stepOps(steps, phase).powerset().oneOf()
    all {
      not(isRefused(g)),
      allOps.size() > 0,
      become(crashed(project, phase, chosen, temps), Crash(phase), allOps, answer, report),
    }
  }

  // A person edits a file between its read and its rename.
  action concurrentEdit = {
    nondet phase = 1.to(2).oneOf()
    nondet chosen = stepOps(steps, phase).powerset().oneOf()
    nondet o = stepOps(steps, phase)
      .filter(isWriteOp)
      .union(Set(Gen({ loc: "", name: "none", text: JUNK, isRemove: true })))
      .oneOf()
    all {
      not(isRefused(g)),
      stepOps(steps, phase).contains(o),
      become(
        changedDuringWrite(project, phase, chosen, o),
        ChangedDuringWrite(opPath(o)),
        allOps,
        answer,
        report),
    }
  }

  // ---- The inputs: a declaration, a rule, a unit, a chapter, a book ----

  action editDecl = {
    nondet l = LOCS.oneOf()
    nondet roll = 1.to(10).oneOf()
    nondet good = GOOD.oneOf()
    nondet bad = BAD.oneOf()
    nondet excluded = Set("a", "a/b", "fx").powerset().oneOf()
    nondet books = BOOK_SETS.oneOf()
    nondet hook = HOOKS.oneOf()
    val d = if (project.decls.keys().contains(l)) project.decls.get(l)
      else {
        content: Good(1),
        exclude: Set(),
        books: Set("std"),
        paths: Set(),
        offs: Set(),
        hook: NoHook,
      }
    all {
      project.decls.keys().contains(l),
      become(
        project.with(
          "decls",
          project.decls.put(l, declOf(l, roll, good, bad, excluded, books, d.paths, d.offs, hook))),
        EditDecl(l),
        Set(),
        answer,
        report),
    }
  }

  // A rule turned `off`, or back on.
  action toggleRule = {
    nondet l = LOCS.oneOf()
    nondet r = RULES.oneOf()
    val d = if (project.decls.keys().contains(l)) project.decls.get(l)
      else {
        content: Good(1),
        exclude: Set(),
        books: Set("std"),
        paths: Set(),
        offs: Set(),
        hook: NoHook,
      }
    val offs = if (d.offs.contains(r)) d.offs.exclude(Set(r)) else d.offs.union(Set(r))
    all {
      project.decls.keys().contains(l),
      become(
        project.with("decls", project.decls.put(l, d.with("offs", offs))),
        ToggleRule({ loc: l, rule: r }),
        Set(),
        answer,
        report),
    }
  }

  // Why: the folder is drawn among those that hold no unit, as a draw the guard refuses has the
  // simulator retry every other choice of the action before it gives up.
  action addUnit = all {
    LOCS.exclude(project.decls.keys()) != Set(),
    {
      nondet l = LOCS.exclude(project.decls.keys()).oneOf()
      nondet roll = 1.to(10).oneOf()
      nondet good = GOOD.oneOf()
      nondet bad = BAD.oneOf()
      nondet excluded = Set("a", "a/b", "fx").powerset().oneOf()
      nondet books = BOOK_SETS.oneOf()
      nondet paths = RELS.powerset().oneOf()
      nondet offs = RULES.powerset().oneOf()
      nondet hook = HOOKS.oneOf()
      become(
        project.with(
          "decls",
          project.decls.put(l, declOf(l, roll, good, bad, excluded, books, paths, offs, hook))),
        AddUnit(l),
        Set(),
        answer,
        report)
    },
  }

  action removeUnit = {
    nondet l = LOCS.oneOf()
    nondet roll = 1.to(4).oneOf()
    all {
      project.decls.keys().contains(l),
      l != ROOT or roll == 1,
      become(
        project.with(
          "decls",
          project.decls.keys().exclude(Set(l)).mapBy(k => project.decls.get(k))),
        RemoveUnit(l),
        Set(),
        answer,
        report),
    }
  }

  // A chapter that names a root file leaves the declaration, or comes back.
  action dropChapter = {
    nondet l = LOCS.oneOf()
    nondet rel = RELS.oneOf()
    val d = if (project.decls.keys().contains(l)) project.decls.get(l)
      else {
        content: Good(1),
        exclude: Set(),
        books: Set("std"),
        paths: Set(),
        offs: Set(),
        hook: NoHook,
      }
    val ps = if (d.paths.contains(rel)) d.paths.exclude(Set(rel))
      else d.paths.union(Set(rel)).intersect(relsOf(l))
    all {
      project.decls.keys().contains(l),
      become(
        project.with("decls", project.decls.put(l, d.with("paths", ps))),
        DropChapter((l, rel)),
        Set(),
        answer,
        report),
    }
  }

  // A book bump, a book added or removed, in one unit's own folder.
  action editLibrary = {
    nondet l = LOCS.oneOf()
    nondet b = Set("std", "x", "y").oneOf()
    nondet v = 0.to(2).oneOf()
    val own = libraryOf(project, l)
    val lib = if (v == 0) own.keys().exclude(Set(b)).mapBy(k => own.get(k)) else own.put(b, v)
    become(
      project.with("library", project.library.put(l, lib)),
      EditLibrary((l, b)),
      Set(),
      answer,
      report)
  }

  // ---- A person or a tool, anywhere ----

  action editGen = {
    nondet l = LOCS.oneOf()
    nondet n = project.gen.get(l).keys().union(Set("none")).oneOf()
    nondet how = 1.to(4).oneOf()
    nondet k = Set("z", "p").oneOf()
    nondet v = 0.to(2).oneOf()
    val t = project.gen.get(l).get(n)
    val t2 = if (how == 1) t.with("layout", t.layout + 1)
             else if (how == 2) t.with("layout", -1)
             else if (how == 3) t.with("tree", t.tree.with("m", t.tree.m.put(k, v)))
             else t.with("tree", t.tree.with("l", t.tree.l.append(7)))
    all {
      project.gen.get(l).keys().contains(n),
      t2 != t,
      become(
        project.with("gen", project.gen.put(l, project.gen.get(l).put(n, t2))),
        EditGen({ loc: l, name: n }),
        Set(),
        answer,
        report),
    }
  }

  action addGen = {
    nondet l = LOCS.oneOf()
    nondet n = ADD_NAMES.oneOf()
    nondet same = Set(true, false).oneOf()
    val t = if (
      same and not(isRefused(g)) and g.synced.contains(l) and g.expected.get(l).keys().contains(n))
              g.expected.get(l).get(n) else JUNK
    all {
      not(project.gen.get(l).keys().contains(n)),
      become(
        project.with("gen", project.gen.put(l, project.gen.get(l).put(n, t))),
        AddGen({ loc: l, name: n }),
        Set(),
        answer,
        report),
    }
  }

  action removeGen = {
    nondet l = LOCS.oneOf()
    nondet n = project.gen.get(l).keys().union(Set("none")).oneOf()
    all {
      project.gen.get(l).keys().contains(n),
      become(
        project.with(
          "gen",
          project.gen.put(
            l,
            genApply(project.gen.get(l), { loc: l, name: n, text: JUNK, isRemove: true }))),
        RemoveGen({ loc: l, name: n }),
        Set(),
        answer,
        report),
    }
  }

  action addIgnored = {
    nondet l = LOCS.oneOf()
    nondet n = project.gen.get(l).keys().union(Set(".DS_Store")).oneOf()
    val f = if (project.gen.get(l).keys().contains(n)) project.gen.get(l)
      else project.gen.get(l).put(n, JUNK)
    all {
      not(project.ign.contains((l, n))),
      become(
        project.with("gen", project.gen.put(l, f)).with("ign", project.ign.union(Set((l, n)))),
        AddIgnored({ loc: l, name: n }),
        Set(),
        answer,
        report),
    }
  }

  action editRoot = {
    nondet k = ROOT_KEYS.oneOf()
    nondet leaf = LEAVES.union(Set("list", "shape", "broken", "delete", "uneditable")).oneOf()
    nondet v = 0.to(3).oneOf()
    nondet l = LISTS.oneOf()
    val r = project.roots.get(k)
    val r2 = if (leaf == "list") r.with("exists", true).with("l", l).with("isList", true)
             else if (leaf == "shape") r.with("exists", true).with("isList", false)
             else if (leaf == "broken") (if (r.exists) r.with("ok", not(r.ok)) else r)
             else if (leaf == "delete") NO_ROOT
             else if (leaf == "uneditable") (
               if (r.exists) r.with("isEditable", not(r.isEditable)) else r)
             else if (v == 3) r.with("m", without(r.m, Set(leaf)))
             else r.with("exists", true).with("m", r.m.put(leaf, v))
    all {
      r2 != r,
      become(
        project.with("roots", project.roots.put(k, r2)),
        EditRoot({ key: k, leaf: leaf }),
        Set(),
        answer,
        report),
    }
  }

  // A formatter or a person changes text outside the owned spans: comments, order, indentation.
  action editRootText = {
    nondet k = ROOT_KEYS.oneOf()
    val r = project.roots.get(k)
    all {
      r.exists,
      become(
        project.with("roots", project.roots.put(k, r.with("layout", r.layout + 1))),
        EditRootText(k),
        Set(),
        answer,
        report),
    }
  }

  action linkRoot = {
    nondet k = ROOT_KEYS.oneOf()
    nondet roll = 1.to(3).oneOf()
    val ls = if (project.rootLinks.contains(k)) project.rootLinks.exclude(Set(k))
      else project.rootLinks.union(Set(k))
    all {
      roll == 1 or project.rootLinks.contains(k),
      become(project.with("rootLinks", ls), LinkRoot(k), Set(), answer, report),
    }
  }

  action link = {
    nondet l = LOCS.oneOf()
    nondet roll = 1.to(3).oneOf()
    val ls = if (project.links.contains(l)) project.links.exclude(Set(l))
      else project.links.union(Set(l))
    all {
      roll == 1 or project.links.contains(l),
      become(project.with("links", ls), Link(l), Set(), answer, report),
    }
  }

  action step = any {
    write, write, check, crash, crash, concurrentEdit,
    editDecl, toggleRule, toggleRule, addUnit, removeUnit, dropChapter, editLibrary,
    editGen, addGen, removeGen, addIgnored,
    editRoot, editRoot, editRootText, linkRoot, link,
  }

  // Crashes in a row, concurrent edits,
  // and a crash followed by an input, rule, unit, chapter or `exclude` change,
  // far more often than `step` draws them.
  action crashHeavy = any {
    crash, crash, crash, concurrentEdit, write,
    editDecl, toggleRule, toggleRule, addUnit, removeUnit, dropChapter, editLibrary, editRoot,
  }

  // Writes and checks among the edits that change what a root file holds,
  // for the replay of root files (tests/proofs/quint-traces.test.ts).
  // Why: no crash, as its drawn subsets of a write's steps cost the most to draw.
  action rootHeavy = any {
    write, write, check, check,
    editRoot,
    editRoot,
    editRoot,
    editRootText,
    toggleRule,
    toggleRule,
    dropChapter,
    editLibrary,
    editDecl,
    addUnit,
    removeUnit,
  }

  // ---- The invariants ----

  val diffs = differencesOf(project)
  val ans = checkOf(project)
  // Computed once per state.
  val wNow = writeOf(project)
  val wPrev = writeOf(prev)
  val diffsPrev = differencesOf(prev)
  val ansPrev = checkOf(prev)
  val isCrash = match last { | Crash(_) => true | ChangedDuringWrite(_) => true | _ => false }
  val wrote = last == Write or isCrash
  val wroteWhole = last == Write and not(isRefused(gPrev))
  val prevClean = not(isRefused(gPrev)) and diffsPrev == Set()
  val editedNow = match last { | ChangedDuringWrite(x) => Set(x) | _ => Set() }
  pure def names(ds: Set[Difference], l: Loc, n: Name, k: Kind): bool =
    ds.exists(d => d.loc == l and d.name == n and d.kind == k)
  pure def sameLeaf(a: RootFile, b: RootFile, k: str): bool =
    (has(a.m, k) and has(b.m, k) and a.m.get(k) == b.m.get(k))
      or (not(has(a.m, k)) and not(has(b.m, k)))
  pure def leavesOfFile(f: RootFile): Set[str] = if (f.exists) f.m.keys() else Set()
  // A root file changed only at these leaves and these list items, its text outside them kept.
  pure def changedOnlyAt(a: RootFile, b: RootFile, ks: Set[str], items: Set[int]): bool = and {
    leavesOfFile(a).union(leavesOfFile(b)).forall(k => ks.contains(k) or sameLeaf(a, b, k)),
    not(a.exists) or (a.ok == b.ok and a.isEditable == b.isEditable and a.layout == b.layout),
    not(a.exists) or not(a.isList) or projectItems(a.l, items) == projectItems(b.l, items),
  }
  // The names `write` owns in a folder: its generated files and `.tmp/`.
  pure def mineAt(g: Generation, l: Loc): Set[Name] =
    (if (g.expected.keys().contains(l)) g.expected.get(l).keys() else Set()).union(Set(TEMP))
  pure def namedLeaves(o: Ownership): Set[str] = o.b.keys()
    .union(o.x.keys())
    .union(droppedFields(o))
    .union(droppedItems(o))

  // 1. No difference but `shadowed` ⇔ `write` changes no file.
  val inv1NoDifferenceIsNoOp = isRefused(g) or ((repaired(diffs) == Set()) iff (wNow == project))

  // 2. Exit 0 ⇒ `write` is a no-op.
  val inv2ExitZeroIsNoOp = exitCode(ans) == 0 implies wNow == project

  // 3. Idempotent.
  val inv3Idempotent = writeOf(wNow) == wNow

  // 4. Converges: only `shadowed` is left.
  val inv4Converges = isRefused(g) or repaired(differencesOf(wNow)) == Set()

  // 5. `check` changes no state.
  val inv5CheckIsPure = last == Check implies project == prev

  // 6. Byte-exact: after `write` each synced folder is its generated files
  //    plus the files git ignores; a person's change in it, outside those, is named.
  val inv6ByteExact = and {
    wroteWhole implies gPrev.synced.forall(l =>
      project.gen.get(l)
        == gPrev.expected.get(l)
          .keys()
          .union(
            prev.gen.get(l)
              .keys()
              .filter(n => prev.ign.contains((l, n)) and not(mineAt(gPrev, l).contains(n))))
        .mapBy(n =>
          if (gPrev.expected.get(l).keys().contains(n)) gPrev.expected.get(l).get(n)
            else prev.gen.get(l).get(n))),
    (prevClean and not(isRefused(g))) implies match last {
      | EditGen(x) =>
        (gPrev.synced.contains(x.loc) and not(project.ign.contains((x.loc, x.name))))
          implies names(diffs, x.loc, x.name, Changed)
      | AddGen(x) =>
        (g.synced.contains(x.loc) and not(project.ign.contains((x.loc, x.name))))
          implies names(diffs, x.loc, x.name, Extra)
      | RemoveGen(x) =>
        (gPrev.synced.contains(x.loc) and not(prev.ign.contains((x.loc, x.name))))
          implies names(diffs, x.loc, x.name, Missing)
      | _ => true
    },
  }

  // 7. Owned leaves hold; owned list items are an ordered subsequence, each once.
  val inv7OwnedLeavesHold = wroteWhole implies gPrev.plans.forall(o => and {
    project.roots.get(o.key).exists or (o.b.keys().size() == 0 and o.bl.length() == 0),
    o.b.keys()
      .forall(k =>
        has(project.roots.get(o.key).m, k) and project.roots.get(o.key).m.get(k) == o.b.get(k)),
    o.bl.length() == 0
      or (
        project.roots.get(o.key).isList
          and isSubsequence(o.bl, project.roots.get(o.key).l)
          and values(o.bl).forall(x => count(project.roots.get(o.key).l, x) == 1)),
  })

  // 8. Missing items first: with no owned item left in the list,
  //    the books' items go before every project item.
  val inv8MissingItemsFirst = wroteWhole implies gPrev.plans.forall(o =>
    val before = prev.roots.get(o.key)
    val kept = before.l.select(x => not(declinedItems(o).contains(x)))
    (
      before.exists
        and before.ok
        and before.isList
        and o.bl.length() > 0
        and values(kept).intersect(values(o.bl)) == Set())
      implies project.roots.get(o.key).l == o.bl.concat(kept))

  // 9. Only owned and declined leaves change; an edit of any other leaf never changes `check`.
  val inv9OnlyOwnedChange = and {
    wrote implies ROOT_KEYS.forall(k => editedNow.contains(k) or
      (if (isRefused(gPrev) or planAt(gPrev, k) == Set()) project.roots.get(k) == prev.roots.get(k)
       else planAt(gPrev, k).forall(o =>
         changedOnlyAt(prev.roots.get(k), project.roots.get(k),
           o.b.keys().union(declinedOf(o)),
           values(o.bl).union(declinedItems(o)))))),
    match last {
      | EditRoot(x) =>
        (
          not(isRefused(gPrev))
            and LEAVES.contains(x.leaf)
            and prev.roots.get(x.key).exists
            and prev.roots.get(x.key).ok
            and planAt(gPrev, x.key).forall(o => not(namedLeaves(o).contains(x.leaf))))
        implies repaired(diffs) == repaired(diffsPrev)
      | _ => true
    },
  }

  // 10. Splice only: `write` keeps every byte outside the owned spans;
  //     an uneditable file it must change refuses;
  //     text outside the owned spans never changes `check`.
  val inv10SpliceOnly = and {
    wrote implies ROOT_KEYS.forall(k => not(prev.roots.get(k).exists) or
      (
        project.roots.get(k).layout == prev.roots.get(k).layout
          and project.roots.get(k).isEditable == prev.roots.get(k).isEditable)),
    isRefused(g)
      or g.plans.forall(o =>
        project.roots.get(o.key).isEditable
          or rootTarget(project.roots.get(o.key), o).f == project.roots.get(o.key)),
    match last { | EditRootText(_) => ans == ansPrev | _ => true },
  }

  // 11. Overwrite is reported: exactly the `B` leaves that held another value or shape,
  //     a book's own bump included.
  val inv11OverwriteReported = wroteWhole implies
    report.overwritten == gPrev.plans.fold(Set(), (acc, o) =>
      val t = prev.roots.get(o.key)
      acc.union(
        if (t.exists and t.ok) o.b.keys().filter(k => isOther(t, o, k)).map(k => (o.key, k))
          else Set())
         .union(if (t.ok and isShapeClash(t, o)) Set((o.key, "[]")) else Set()))

  // 12. A declined leaf goes only if it still holds its `X` value;
  //     else it stays and is reported `left`.
  val inv12DeclinedOnlyIfUnchanged = wroteWhole implies gPrev.plans.forall(o =>
    val before = prev.roots.get(o.key)
    val after = project.roots.get(o.key)
    and {
      not(before.exists) or not(before.ok) or declinedLeaves(o).forall(k =>
        if (not(has(before.m, k))) not(has(after.m, k))
        else if (before.m.get(k) == o.x.get(k)) not(has(after.m, k))
        else has(after.m, k)
          and after.m.get(k) == before.m.get(k)
          and report.left.contains((o.key, k))),
      not(before.exists)
        or not(before.isList)
        or declinedItems(o).forall(x => not(holds(after.l, x))),
    })

  // 13. A keyed item no entry writes any more goes whole if it holds exactly what was written;
  //     else every field of it stays and the item is reported `left`.
  val inv13DeclinedItemWhole = wroteWhole implies gPrev.plans.forall(o =>
    val before = prev.roots.get(o.key)
    val after = project.roots.get(o.key)
    not(before.exists) or not(before.ok) or droppedItems(o).forall(i =>
      val written = o.x.keys().intersect(ITEM_FIELDS.get(i))
      val held = before.m.keys().intersect(ITEM_FIELDS.get(i))
      if (held == Set()) after.m.keys().intersect(ITEM_FIELDS.get(i)) == Set()
      else if (held == written and written.forall(k => before.m.get(k) == o.x.get(k)))
        after.m.keys().intersect(ITEM_FIELDS.get(i)) == Set()
          and not(report.left.contains((o.key, i)))
      else ITEM_FIELDS.get(i).forall(k => sameLeaf(before, after, k))
        and report.left.contains((o.key, i))))

  // 14. Keyed items: a book item's fields are owned one by one;
  //     a project field inside it never changes.
  val inv14KeyedItems = wroteWhole implies gPrev.plans.forall(o =>
    has(o.b, "core.f") implies and {
      project.roots.get(o.key).m.get("core.f") == o.b.get("core.f"),
      not(prev.roots.get(o.key).exists)
        or sameLeaf(prev.roots.get(o.key), project.roots.get(o.key), "core.p"),
    })

  // 15. Tails are the project's:
  //     a leaf in neither `B` nor `X` is never changed by `write` or a crash,
  //     and never reported by `write`, nor by `check` but as `shadowed`.
  val inv15TailsAreTheProjects = and {
    wrote implies ROOT_KEYS.forall(k => editedNow.contains(k) or
      leavesOfFile(prev.roots.get(k)).forall(x =>
        (not(isRefused(gPrev)) and planAt(gPrev, k).exists(o => namedLeaves(o).contains(x)))
          or sameLeaf(prev.roots.get(k), project.roots.get(k), x))),
    last == Write
      implies report.overwritten.union(report.left).forall(e => x_named(gPrev, e._1, e._2)),
    isRefused(g)
      or repaired(diffs)
        .forall(d =>
          not(ROOT_KEYS.contains((d.loc, d.name)))
            or d.leaves.forall(x => x == "[]" or x_named(g, (d.loc, d.name), x))),
  }
  pure def x_named(g: Generation, k: RootKey, x: str): bool = planAt(g, k)
    .exists(o => namedLeaves(o).contains(x) or x == "[]")

  // 16. Decline round trip: from a written state,
  //     turning a rule `off`, writing, turning it back on and writing
  //     gives every leaf of the unit's root files its `B` value again, loses no project leaf,
  //     and gives back every leaf and every byte outside the owned spans.
  pure def withRule(p: Project, u: Loc, r: str, isOff: bool): Project =
    p.with(
      "decls",
      p.decls.put(
        u,
        p.decls.get(u)
          .with(
            "offs",
            if (isOff) p.decls.get(u).offs.union(Set(r)) else p.decls.get(u).offs.exclude(Set(r)))))
  val inv16DeclineRoundTrip = (wroteWhole and not(isRefused(g)) and g.units.contains(ROOT)) implies
    RULES.exclude(project.decls.get(ROOT).offs).forall(r =>
      val there = writeOf(withRule(project, ROOT, r, true))
      val back = writeOf(withRule(there, ROOT, r, false))
      isRefused(generationOf(withRule(project, ROOT, r, true))) or
      g.plans.filter(o => o.unit == ROOT).forall(o => and {
        o.b.keys().forall(k => back.roots.get(o.key).m.get(k) == o.b.get(k)),
        leavesOfFile(project.roots.get(o.key)) == leavesOfFile(back.roots.get(o.key)),
        values(project.roots.get(o.key).l) == values(back.roots.get(o.key).l),
        project.roots.get(o.key).m == back.roots.get(o.key).m,
        project.roots.get(o.key).layout == back.roots.get(o.key).layout,
      }))

  // 17. Confinement: nothing written or removed under `exclude`, in a symlink,
  //     or among the files git ignores other than the CLI's own;
  //     a root path under `exclude` or symlinked, a symlinked synced folder,
  //     a path leaving it and a root key inside `presets.gen` refuse.
  val earlyRefusal = g.refusal.intersect(Set(NotAProject, BookNotFound, Findings)).size() > 0
  val inv17Confinement = and {
    wrote implies ops.forall(o => match o {
      | Gen(x) =>
        gPrev.synced.contains(x.loc)
          and not(prev.links.contains(x.loc))
          and not(OUTSIDE.contains(x.name))
                  and not(isCovered(prev, gPrev.units, x.loc))
                  and (
                    not(prev.ign.contains((x.loc, x.name)))
                      or mineAt(gPrev, x.loc).contains(x.name))
      | Root(x) =>
        not(isCovered(prev, gPrev.units, x.key._1))
          and not(prev.rootLinks.contains(x.key))
          and gPrev.units.contains(x.unit)
    }),
    wrote
      implies LOCS.forall(l =>
        isCovered(prev, gPrev.units, l) implies project.gen.get(l) == prev.gen.get(l)),
    wrote
      implies ROOT_KEYS.forall(k =>
        isCovered(prev, gPrev.units, k._1) implies project.roots.get(k) == prev.roots.get(k)),
    wrote implies LOCS.forall(l => prev.gen.get(l).keys().forall(n =>
      (prev.ign.contains((l, n)) and not(mineAt(gPrev, l).contains(n)))
        implies lookup(project.gen.get(l), n) == lookup(prev.gen.get(l), n))),
    earlyRefusal or g.synced.intersect(project.links) == Set() or g.refusal.contains(PathOutside),
    isRefused(g)
      or g.plans.forall(o =>
        not(project.rootLinks.contains(o.key)) and not(isCovered(project, g.units, o.key._1))),
  }

  // 18. Units outermost first; a covered declaration is no unit and is never read.
  pure def coveredIn(p: Project, l: Loc): bool = isCovered(p, generationOf(p).units, l)
  val inv18Units = and {
    generate(project, reverse(LISTING)) == g,
    g.units.forall(u => not(isCovered(project, g.units, u))),
    match last {
      | EditDecl(l) =>
        (coveredIn(prev, l) and coveredIn(project, l))
          implies (ans == ansPrev and wNow.roots == wPrev.roots)
      | ToggleRule(x) =>
        (coveredIn(prev, x.loc) and coveredIn(project, x.loc)) implies ans == ansPrev
      | AddUnit(l) =>
        (coveredIn(prev, l) and coveredIn(project, l))
          implies (ans == ansPrev and wNow.roots == wPrev.roots)
      | RemoveUnit(l) =>
        (coveredIn(prev, l) and coveredIn(project, l))
          implies (ans == ansPrev and wNow.roots == wPrev.roots)
      | _ => true
    },
  }

  // 19. `exclude` belongs to its unit.
  val inv19ExcludeBelongsToItsUnit =
    project.decls.keys().forall(l => g.units.contains(l) iff not(isCovered(project, g.units, l)))
    and g.units.subseteq(g.synced)

  // 20. Nesting: a declaration or `presets.gen` inside a synced folder is that folder's file.
  val inv20Nesting = and {
    g.units.subseteq(LOCS),
    wroteWhole
      implies gPrev.synced.forall(l =>
        project.gen.get(l).keys().intersect(NESTED).forall(n => prev.ign.contains((l, n)))),
  }

  // 21. A refusal writes nothing, and no crash or concurrent edit happens inside a refused write.
  val inv21RefusalWritesNothing = isRefused(gPrev)
    implies ((last == Write implies project == prev) and not(isCrash))

  // 22. History-free: `write` reads only the inputs and the files as they stand:
  //     the listing's order changes nothing,
  //     and a unit's generated files on disk do not change what it gives.
  pure def withoutGenerated(p: Project, us: Set[Loc]): Project =
    p.with(
      "gen",
      LOCS.mapBy(l =>
        if (us.contains(l)) p.gen.get(l)
          .keys()
          .filter(n => p.ign.contains((l, n)) and n != TEMP)
          .mapBy(n => p.gen.get(l).get(n))
          else p.gen.get(l)))
  val inv22HistoryFree = and {
    generate(project, reverse(LISTING)) == g,
    isRefused(g) or writeOf(withoutGenerated(project, g.units)) == wNow,
  }

  // 23. No lost update: a file edited between its read and its rename keeps the person's text;
  //     no later step runs.
  val inv23NoLostUpdate = match last {
    | ChangedDuringWrite(x) => and {
        ROOT_KEYS.forall(k => k == x implies project.roots.get(k).m.get("p") == 9),
        LOCS.forall(l => (l == x._1 and project.gen.get(l).keys().contains(x._2)) implies
          (ROOT_KEYS.contains(x) or project.gen.get(l).get(x._2).tree.m.keys().contains("edit"))),
        ROOT_KEYS.forall(k =>
          k == x
            or project.roots.get(k) == prev.roots.get(k)
            or project.roots.get(k) == wPrev.roots.get(k)),
      }
    | _ => true
  }

  // 24. Crash: each file is old or new (or a `.tmp/` leftover);
  //     every difference names a file the write was changing or a `.tmp/` leftover;
  //     the next `write` converges, and gives what a `write` without the crash gave.
  val inv24Crash = and {
    isCrash implies and {
      ROOT_KEYS.forall(k =>
        editedNow.contains(k)
          or project.roots.get(k) == prev.roots.get(k)
          or project.roots.get(k) == wPrev.roots.get(k)),
      LOCS.forall(l =>
        project.gen.get(l)
          .keys()
          .forall(n =>
            n == TEMP
              or editedNow.contains((l, n))
              or lookup(project.gen.get(l), n) == lookup(prev.gen.get(l), n)
              or lookup(project.gen.get(l), n) == lookup(wPrev.gen.get(l), n))),
      repaired(diffs)
        .forall(d =>
          d.name == TEMP
            or ops.exists(o => opPath(o) == (d.loc, d.name))
            or editedNow.contains((d.loc, d.name))),
      repaired(differencesOf(wNow)) == Set(),
      g.synced.forall(l => not(wNow.gen.get(l).keys().contains(TEMP))),
    },
    (match last { | Crash(_) => true | _ => false }) implies wNow == wPrev,
  }

  // ---- Kept from the earlier rounds ----

  // 25. Shadowed is reported, never written: `check` names only the project's leaves of `m`
  //     at a leaf of the `t1` its import line names, and `write` leaves them as they are.
  val inv25ShadowedReported = and {
    wroteWhole implies shadowedIn(diffs) == shadowedIn(diffsPrev),
    isRefused(g)
      or shadowedIn(diffs)
        .forall(d =>
          planAt(g, (d.loc, d.name))
            .exists(o =>
              o.rel == "m"
                and d.leaves.forall(x =>
                  has(project.roots.get(o.key).m, x)
                    and not(has(o.b, x))
                    and has(g.expected.get(o.unit).get("t1").tree.m, x)))),
  }

  // A. The plan and the check name the same files, `shadowed` aside.
  val invAPlanIsCheck = isRefused(g)
    or plan(project, g).map(opPath) == repaired(diffs).map(d => (d.loc, d.name))

  // C. A book no unit declares is never read, and a unit reads its books from its own folder alone:
  // a book of one folder's library that the unit there does not declare changes no answer,
  // whatever the other units declare.
  val invCUndeclaredBooks = match last {
    | EditLibrary(x) =>
      not(
        declaredAt(prev, gPrev.units, x._1)
          .union(declaredAt(project, g.units, x._1))
          .contains(x._2))
        implies ans == ansPrev
    | _ => true
  }

  // F. Every write that does not refuse runs the command of every unit, in the unit's folder,
  // once its steps are done, whatever it changed, and one that fails fails the write;
  // a refused write runs none.
  val invFHooksAfterWrite = last == Write implies and {
    report.ran
      == (
        if (isRefused(gPrev)) Set() else gPrev.units.filter(u => prev.decls.get(u).hook != NoHook)),
    report.failed == report.ran.filter(u => prev.decls.get(u).hook == Fails),
    writeExitOf(prev) == (if (isRefused(gPrev) or report.failed != Set()) 1 else 0),
  }

  // D. After `write`, no former unit is left.
  val invDFormerUnitsGone = wroteWhole implies g.synced == g.units

  // E. `check` and `write` refuse alike.
  val invERefusalShared = isRefused(g) implies (wNow == project and diffs == Set())

  val invariants = and {
    inv1NoDifferenceIsNoOp,
    inv2ExitZeroIsNoOp,
    inv3Idempotent,
    inv4Converges,
    inv5CheckIsPure,
    inv6ByteExact,
    inv7OwnedLeavesHold,
    inv8MissingItemsFirst,
    inv9OnlyOwnedChange,
    inv10SpliceOnly,
    inv11OverwriteReported,
    inv12DeclinedOnlyIfUnchanged,
    inv13DeclinedItemWhole,
    inv14KeyedItems,
    inv15TailsAreTheProjects,
    inv16DeclineRoundTrip,
    inv17Confinement,
    inv18Units,
    inv19ExcludeBelongsToItsUnit,
    inv20Nesting,
    inv21RefusalWritesNothing,
    inv22HistoryFree, inv23NoLostUpdate, inv24Crash, inv25ShadowedReported,
    invAPlanIsCheck,
    invCUndeclaredBooks,
    invDFormerUnitsGone,
    invERefusalShared,
    invFHooksAfterWrite,
  }

  // ---- Witnesses: states the runs should reach, so the invariants are not vacuous ----

  pure def isTail(g: Generation, k: RootKey, x: str): bool = not(
    planAt(g, k).exists(o => namedLeaves(o).contains(x)))
  val witnessOverwritten = last == Write and report.overwritten.exists(x => x._2 != "[]")
  val witnessBumpOverwritten = last == Write and report.overwritten.exists(e =>
    e._2 != "[]"
      and everB.exists(b =>
        b._1 == e._1
          and b._2 == e._2
          and has(prev.roots.get(e._1).m, e._2)
          and b._3 == prev.roots.get(e._1).m.get(e._2)))
  val witnessShapeClash = last == Write and report.overwritten.exists(x => x._2 == "[]")
  val witnessLeft = last == Write and report.left != Set()
  val witnessDeclinedRemoved = wroteWhole and gPrev.plans.exists(o =>
    declinedOf(o)
      .exists(k => has(prev.roots.get(o.key).m, k) and not(has(project.roots.get(o.key).m, k))))
  val witnessDeclinedItemRemoved = wroteWhole and gPrev.plans.exists(o =>
    declinedItems(o)
      .exists(x => holds(prev.roots.get(o.key).l, x) and not(holds(project.roots.get(o.key).l, x))))
  val witnessDeclinedItemWhole = wroteWhole and gPrev.plans.exists(o =>
    droppedItems(o)
      .exists(i =>
        isItemIn(prev.roots.get(o.key), i) and not(isItemIn(project.roots.get(o.key), i))))
  val witnessDeclinedItemLeft = wroteWhole and gPrev.plans.exists(o =>
    droppedItems(o).exists(i => report.left.contains((o.key, i))))
  val witnessDeclinedText = wroteWhole
    and gPrev.plans.exists(o =>
      o.rel == "x"
        and o.b.keys().size() == 0
        and has(prev.roots.get(o.key).m, "")
        and not(has(project.roots.get(o.key).m, "")))
  val witnessSeveralRootFiles = wroteWhole
    and gPrev.units.exists(u => gPrev.plans.filter(o => o.unit == u).size() >= 3)
  val witnessRootBelowFolder = wroteWhole
    and gPrev.plans.exists(o =>
      o.rel == "a/m2" and project.roots.get(o.key) != prev.roots.get(o.key))
  val witnessItemsFirst = wroteWhole and gPrev.plans.exists(o =>
    prev.roots.get(o.key).exists and prev.roots.get(o.key).isList and o.bl.length() > 0
    and values(prev.roots.get(o.key).l).intersect(values(o.bl)) == Set()
      and prev.roots.get(o.key).l.length() > 0)
  val witnessKeyedProjectField = wroteWhole and gPrev.plans.exists(o =>
    has(o.b, "core.f")
      and has(prev.roots.get(o.key).m, "core.p")
      and not(sameLeaf(prev.roots.get(o.key), project.roots.get(o.key), "core.f")))
  val witnessTailKept = wroteWhole and everB.exists(e =>
    isTail(gPrev, e._1, e._2)
      and has(prev.roots.get(e._1).m, e._2)
      and prev.roots.get(e._1).m.get(e._2) == e._3
      and project.roots.get(e._1).m.get(e._2) == e._3)
  val witnessTailItemKept = wroteWhole and everItems.exists(e =>
    not(planAt(gPrev, e._1).exists(o => values(o.bl).union(values(o.xl)).contains(e._2)))
      and holds(prev.roots.get(e._1).l, e._2)
      and holds(project.roots.get(e._1).l, e._2))
  val witnessFormerRootsKept = wroteWhole
    and gPrev.synced.exclude(gPrev.units)
      .exists(l => ROOT_KEYS.exists(k => k._1 == l and leavesOfFile(prev.roots.get(k)) != Set()))
  val witnessRoundTripChecked = wroteWhole
    and not(isRefused(g))
    and g.units.contains(ROOT)
    and RULES.exclude(project.decls.get(ROOT).offs) != Set()
  val witnessSymlinkRefused = g.refusal.contains(PathOutside)
    and LOCS.forall(l => not(project.links.contains(l)))
    and project.rootLinks != Set()
  val witnessRootUnderData = g.refusal.contains(PathOutside)
    and project.decls.get(ROOT).paths.contains("a/m2")
    and isCovered(project, g.units, "a")
  val witnessUneditable = g.refusal.contains(RootFileUneditable)
  val witnessUnreadable = g.refusal.contains(RootFileUnreadable)
  val witnessIgnoredKept = wroteWhole
    and gPrev.synced.exists(l =>
      prev.ign.exists(x =>
        x._1 == l
          and not(mineAt(gPrev, l).contains(x._2))
          and project.gen.get(l).keys().contains(x._2)))
  val witnessIgnoredGenerated = wroteWhole
    and gPrev.synced.exists(l =>
      prev.ign.exists(x => x._1 == l and gPrev.expected.get(l).keys().contains(x._2)))
  val witnessChangedDuringWrite = match last { | ChangedDuringWrite(_) => true | _ => false }
  val witnessChangedRootDuringWrite = match last {
    | ChangedDuringWrite(x) => ROOT_KEYS.contains(x)
    | _ => false
  }
  val witnessCrashTemp = isCrash and LOCS.exists(l => project.gen.get(l).keys().contains(TEMP))
  val witnessCrashMix = last == Crash(2) and diffs != Set()
  val witnessTwoCrashes = isCrash and LOCS.exists(l => prev.gen.get(l).keys().contains(TEMP))
  val witnessCrashThenInputChange = (
    match last {
      | EditDecl(_) => true
      | ToggleRule(_) => true
      | RemoveUnit(_) => true
      | DropChapter(_) => true
      | EditLibrary(_) => true
      | _ => false
    })
    and LOCS.exists(l => project.gen.get(l).keys().contains(TEMP))
  val witnessShadowed = wroteWhole and shadowedIn(diffs) != Set()
  val witnessShadowedKeyedField = wroteWhole
    and shadowedIn(diffs).exists(d => d.leaves.contains("kk.p"))
  val witnessOtherKeyNotShadowed = wroteWhole and g.plans.exists(o => o.rel == "m"
    and has(project.roots.get(o.key).m, "core.p") and not(has(o.b, "core.p"))
    and not(
      shadowedIn(diffs).exists(d => (d.loc, d.name) == o.key and d.leaves.contains("core.p"))))
  val witnessHookFailed = wroteWhole and report.failed != Set() and project != prev
  val witnessHookOfUnchangedUnit = wroteWhole
    and report.ran.exists(u => not(plan(prev, gPrev).map(opUnit).contains(u)))
  val witnessHookAfterNoChange = wroteWhole and project == prev and report.ran != Set()
  val witnessOwnLibraryRefused = g.refusal == Set(BookNotFound)
    and g.units.exists(u =>
      absentBooks(project, u).size() > 0
        and g.units.exists(o =>
          o != u and libraryOf(project, o).keys().intersect(absentBooks(project, u)).size() > 0))
  val witnessNestedRemoved = wroteWhole
    and gPrev.synced.exists(l =>
      prev.gen.get(l).keys().intersect(NESTED).exists(n => not(prev.ign.contains((l, n)))))
}
