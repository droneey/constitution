module presets_test {
  import presets.* from "../../quint/presets"
  import mbt_presets.* from "../../quint/mbt_presets"

  pure def decl(
    c: Content,
    excluded: Set[Loc],
    books: Set[str],
    paths: Set[str],
    offs: Set[str]): Declaration =
    { content: c, exclude: excluded, books: books, paths: paths, offs: offs, hook: NoHook }
  pure def file(m: str -> int, l: List[int]): RootFile = NO_ROOT.with("exists", true)
    .with("m", m)
    .with("l", l)
  pure val MLX: Set[str] = Set("m", "l", "x")

  pure val P: Project = {
    decls: Map(
      "" -> decl(Good(1), Set("fx"), Set("std"), MLX, Set()),
      "a" -> decl(Good(2), Set(), Set("std", "x"), MLX, Set()),
      "fx" -> decl(Failing, Set(), Set("y"), Set("m"), Set()),
    ),
    library: LOCS.mapBy(l => Map("std" -> 1, "x" -> 1)),
    gen: LOCS.mapBy(l => if (l == "fx") GOLDEN else Map()),
    roots: ROOT_KEYS.mapBy(k =>
      if (k == ("", "m")) file(Map("k1" -> 1, "p" -> 9), [7])
      else if (k == ("", "l")) file(Map(), [7, 1, 2])
      else if (k == ("a", "m")) file(Map("k1" -> 2, "p" -> 3, "core.p" -> 4), [8, 1])
      else if (k == ("a", "l")) file(Map(), [2, 7, 1])
      else if (k == ("a", "x")) file(Map("" -> 5), [])
      else if (k == ("fx", "m")) file(Map("k1" -> 7), [])
      else NO_ROOT),
    links: Set(),
    rootLinks: Set(),
    ign: Set(),
  }

  action start(p: Project): bool = all {
    project' = p, prev' = p, last' = Init, ops' = Set(), answer' = NO_ANSWER, report' = NO_REPORT,
    everB' = Set(), everItems' = Set(), plans' = Set(),
  }
  action doEditDecl(l: Loc, d: Declaration): bool =
    become(project.with("decls", project.decls.put(l, d)), EditDecl(l), Set(), answer, report)
  action doToggle(l: Loc, r: str): bool =
    val d = project.decls.get(l)
    become(
      project.with(
        "decls",
        project.decls.put(
          l,
          d.with(
            "offs",
            if (d.offs.contains(r)) d.offs.exclude(Set(r)) else d.offs.union(Set(r))))),
      ToggleRule({ loc: l, rule: r }),
      Set(),
      answer,
      report)
  action doRemoveUnit(l: Loc): bool =
    become(
      project.with("decls", project.decls.keys().exclude(Set(l)).mapBy(k => project.decls.get(k))),
      RemoveUnit(l),
      Set(),
      answer,
      report)
  action doDropChapter(l: Loc, rel: str): bool =
    become(
      project.with(
        "decls",
        project.decls.put(
          l,
          project.decls.get(l).with("paths", project.decls.get(l).paths.exclude(Set(rel))))),
      DropChapter((l, rel)),
      Set(),
      answer,
      report)
  // A book bumped or added in every unit's own folder, as one release reaches each unit's install.
  action doEditLibrary(b: str, v: int): bool =
    become(
      project.with("library", LOCS.mapBy(l => libraryOf(project, l).put(b, v))),
      EditLibrary((ROOT, b)),
      Set(),
      answer,
      report)
  action doEditLibraryAt(l: Loc, b: str, v: int): bool =
    become(
      project.with("library", project.library.put(l, libraryOf(project, l).put(b, v))),
      EditLibrary((l, b)),
      Set(),
      answer,
      report)
  action doEditGen(l: Loc, n: Name, t: Text): bool =
    become(
      project.with("gen", project.gen.put(l, project.gen.get(l).put(n, t))),
      EditGen({ loc: l, name: n }),
      Set(),
      answer,
      report)
  action doAddGen(l: Loc, n: Name, t: Text): bool =
    become(
      project.with("gen", project.gen.put(l, project.gen.get(l).put(n, t))),
      AddGen({ loc: l, name: n }),
      Set(),
      answer,
      report)
  action doIgnore(l: Loc, n: Name): bool =
    val f = if (project.gen.get(l).keys().contains(n)) project.gen.get(l)
      else project.gen.get(l).put(n, JUNK)
    become(
      project.with("gen", project.gen.put(l, f)).with("ign", project.ign.union(Set((l, n)))),
      AddIgnored({ loc: l, name: n }),
      Set(),
      answer,
      report)
  action doSetRoot(k: RootKey, f: RootFile, leaf: str): bool =
    become(
      project.with("roots", project.roots.put(k, f)),
      EditRoot({ key: k, leaf: leaf }),
      Set(),
      answer,
      report)
  action doRootText(k: RootKey): bool =
    become(
      project.with("roots", project.roots.put(k, project.roots.get(k).with("layout", 3))),
      EditRootText(k),
      Set(),
      answer,
      report)
  action doLinkRoot(k: RootKey): bool = become(
    project.with("rootLinks", project.rootLinks.union(Set(k))),
    LinkRoot(k),
    Set(),
    answer,
    report)
  action doLink(l: Loc): bool = become(
    project.with("links", project.links.union(Set(l))),
    Link(l),
    Set(),
    answer,
    report)
  action doCrash(phase: int, chosen: (Set[Op]) => Set[Op], temps: (Set[Op]) => Set[Op]): bool =
    become(
      crashed(project, phase, chosen(stepOps(steps, phase)), temps(stepOps(steps, phase))),
      Crash(phase),
      allOps,
      answer,
      report)
  action doConcurrent(phase: int, o: Op): bool =
    become(
      changedDuringWrite(project, phase, stepOps(steps, phase), o),
      ChangedDuringWrite(opPath(o)),
      allOps,
      answer,
      report)

  pure def none(ops: Set[Op]): Set[Op] = Set()
  pure def every(ops: Set[Op]): Set[Op] = ops
  pure def half(ops: Set[Op]): Set[Op] = ops.filter(o => opPath(o)._1 == "")
  pure def kinds(ds: Set[Difference]): Set[(Loc, Name, Kind)] = ds.map(d => (d.loc, d.name, d.kind))
  pure def leavesAt(ds: Set[Difference], k: RootKey, kind: Kind): Set[str] =
    ds.filter(d => (d.loc, d.name) == k and d.kind == kind)
      .fold(Set(), (acc, d) => acc.union(d.leaves))
  val rootM: RootFile = project.roots.get(("", "m"))
  val rootL: RootFile = project.roots.get(("", "l"))
  val aM: RootFile = project.roots.get(("a", "m"))

  run writeOwnsTheBooksLeavesTest =
    start(P).then(write)
      .expect(and {
        rootM.m
          == Map(
            "k1" -> 1,
            "p" -> 9,
            "core.f" -> 1,
            "k4" -> 1,
            "k3" -> 1,
            "kk.f" -> 1,
            "kk.g" -> 1),
        rootM.l == [1, 9, 7],
        rootL.l == [7, 1, 2, 5],
        project.roots.get(("", "x")).m == Map("" -> 1),
        aM.m
          == Map(
            "k1" -> 1,
            "p" -> 3,
            "core.p" -> 4,
            "core.f" -> 1,
            "k4" -> 1,
            "k2" -> 1,
            "k3" -> 1,
            "kk.f" -> 1,
            "kk.g" -> 1),
        aM.l == [8, 1, 9],
        project.roots.get(("a", "l")).l == [1, 2, 5, 7],
        project.roots.get(("a", "x")).m == Map("" -> 1),
        report.overwritten == Set((("a", "m"), "k1"), (("a", "x"), "")),
        project.gen.get("fx") == GOLDEN
          and project.roots.get(("fx", "m")) == P.roots.get(("fx", "m")),
        witnessOverwritten,
        witnessSeveralRootFiles,
        witnessItemsFirst,
        witnessKeyedProjectField,
        witnessRoundTripChecked,
        invariants,
      })
      .then(check).expect(and { answer.differences == Set(), exitCode(answer) == 0, invariants })

  run unitReadsItsOwnBooksTest =
    start(P.with("library", P.library.put("a", Map("std" -> 1))))
      .then(write)
        .expect(
          and {
            gPrev.refusal == Set(BookNotFound),
            project == prev,
            witnessOwnLibraryRefused,
            invariants,
          })
      .then(doEditLibraryAt("a", "x", 1))
        .then(write)
        .expect(and { not(isRefused(gPrev)), project != prev, invariants })

  run ownLibraryBumpTest =
    start(P).then(write).then(doEditLibraryAt("a", "std", 2))
      .expect(and {
        kinds(differencesOf(project)).exists(d => d._1 == "a"),
        not(kinds(differencesOf(project)).exists(d => d._1 == ROOT)),
        invariants,
      })

  run hooksRunAfterWriteTest =
    start(
      P.with(
        "decls",
        P.decls.put("", P.decls.get("").with("hook", Fails))
          .put("a", P.decls.get("a").with("hook", Passes))))
      .then(write)
      .expect(and {
        report.ran == Set("", "a"),
        report.failed == Set(""),
        writeExitOf(prev) == 1,
        project != prev,
        witnessHookFailed,
        invariants,
      })
      .then(write)
        .expect(
          and {
            report.ran == Set("", "a"),
            report.failed == Set(""),
            writeExitOf(prev) == 1,
            project == prev,
            witnessHookAfterNoChange,
            invariants,
          })
      .then(doEditLibraryAt("a", "std", 2))
      .then(write)
        .expect(
          and {
            report.ran == Set("", "a"),
            report.failed == Set(""),
            project != prev,
            witnessHookOfUnchangedUnit,
            invariants,
          })

  run refusedWriteRunsNoHookTest =
    start(
      P.with(
        "decls",
        P.decls.put("a", decl(Failing, Set(), Set("std"), MLX, Set()).with("hook", Passes))))
      .then(write).expect(and { report.ran == Set(), writeExitOf(prev) == 1, invariants })

  run secondWriteDoesNothingTest =
    start(P)
      .then(write)
      .then(write)
      .expect(and { project == prev, report == NO_REPORT, invariants })

  run checkIsPureTest =
    start(P).then(check)
      .expect(and {
        project == prev,
        leavesAt(answer.differences, ("a", "m"), Overwrite) == Set("k1"),
        leavesAt(answer.differences, ("a", "m"), Missing)
          == Set("k2", "k3", "k4", "core.f", "kk.f", "kk.g", "[]"),
        leavesAt(answer.differences, ("", "m"), Missing)
          == Set("core.f", "k3", "k4", "kk.f", "kk.g", "[]"),
        leavesAt(answer.differences, ("a", "l"), Missing) == Set("[]"),
        invariants,
      })

  run declineRoundTripTest =
    start(P).then(write).then(doToggle("", "r3"))
      .expect(and {
        leavesAt(differencesOf(project), ("", "m"), Declined) == Set("k3", "[]"),
        invariants,
      })
      .then(write)
        .expect(
          and {
            not(has(rootM.m, "k3")),
            rootM.l == [1, 7],
            report.left == Set(),
            witnessDeclinedRemoved,
            witnessDeclinedItemRemoved,
            invariants,
          })
      .then(doToggle("", "r3")).then(write)
      .expect(
        and {
          rootM.m.get("k3") == 1,
          rootM.l == [1, 9, 7],
          report.overwritten == Set(),
          invariants,
        })

  run declinedEditedLeafIsLeftTest =
    start(P)
      .then(write)
      .then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("k3", 2)), "k3"))
      .then(doToggle("", "r3"))
      .then(write)
      .expect(
        and {
          rootM.m.get("k3") == 2,
          report.left == Set((("", "m"), "k3")),
          witnessLeft,
          invariants,
        })
      .then(doToggle("", "r3")).then(write)
      .expect(
        and { rootM.m.get("k3") == 1, report.overwritten == Set((("", "m"), "k3")), invariants })

  run declinedKeyedItemTest =
    start(P).then(write).then(doToggle("", "rk"))
      .expect(
        and { leavesAt(differencesOf(project), ("", "m"), Declined) == Set("kk"), invariants })
      .then(write)
        .expect(
          and {
            not(has(rootM.m, "kk.f")),
            not(has(rootM.m, "kk.g")),
            report.left == Set(),
            witnessDeclinedItemWhole,
            invariants,
          })
      .then(doToggle("", "rk")).then(write)
      .expect(
        and { rootM == writeOf(P).roots.get(("", "m")), report.overwritten == Set(), invariants })

  run declinedKeyedItemWithAProjectFieldIsLeftTest =
    start(P)
      .then(write)
      .then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("kk.p", 4)), "kk.p"))
      .then(doToggle("", "rk"))
      .expect(and { leavesAt(differencesOf(project), ("", "m"), Declined) == Set(), invariants })
      .then(write)
      .expect(
        and {
          rootM.m.get("kk.f") == 1,
          rootM.m.get("kk.g") == 1,
          rootM.m.get("kk.p") == 4,
          report.left == Set((("", "m"), "kk")),
          witnessDeclinedItemLeft,
          invariants,
        })
      .then(doToggle("", "rk")).then(write)
      .expect(and { project == prev, report.left == Set(), invariants })

  run declinedKeyedItemChangedIsLeftTest =
    start(P)
      .then(write)
      .then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("kk.g", 2)), "kk.g"))
      .then(doToggle("", "rk"))
      .then(write)
      .expect(
        and {
          rootM.m.get("kk.f") == 1,
          rootM.m.get("kk.g") == 2,
          report.left == Set((("", "m"), "kk")),
          invariants,
        })
      .then(doToggle("", "rk")).then(write)
      .expect(
        and {
          rootM.m.get("kk.g") == 1,
          report.overwritten == Set((("", "m"), "kk.g")),
          invariants,
        })

  run declinedTextTest =
    start(P).then(write).then(doToggle("", "rx")).then(write)
      .expect(
        and {
          project.roots.get(("", "x")).exists,
          project.roots.get(("", "x")).m == Map(),
          witnessDeclinedText,
          invariants,
        })

  run bookBumpTest =
    start(P).then(write).then(doEditLibrary("std", 2))
      .expect(
        and {
          not(leavesAt(differencesOf(project), ("", "m"), Overwrite).contains("k4")),
          invariants,
        })
      .then(write)
      .expect(and {
        rootM.m.get("k1") == 2, rootM.m.get("k4") == 1,
        rootM.l == [1, 2, 9, 7],
        rootL.l == [7, 1, 2, 3, 5],
        report.overwritten.contains((("", "m"), "k1")),
        not(report.overwritten.exists(e => e._2 == "k4")),
        witnessBumpOverwritten, witnessTailKept,
        invariants,
      })
      .then(check).expect(and { answer.differences == Set(), invariants })

  run removedUnitLeavesTailsTest =
    start(P).then(write).then(doRemoveUnit("a")).then(write)
      .expect(
        and {
          aM == prev.roots.get(("a", "m")),
          project.gen.get("a") == Map(),
          witnessFormerRootsKept,
          invariants,
        })

  run removedChapterLeavesTailsTest =
    start(P).then(write).then(doDropChapter("", "l")).then(write)
      .expect(
        and {
          rootL.l == [7, 1, 2, 5],
          differencesOf(project) == Set(),
          witnessTailItemKept,
          invariants,
        })

  run shadowedLeafTest =
    start(P).then(write).then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("c", 4)), "c"))
      .expect(
        and {
          kinds(differencesOf(project)) == Set(("", "m", Shadowed)),
          leavesAt(differencesOf(project), ("", "m"), Shadowed) == Set("c"),
          invariants,
        })
      .then(write)
        .expect(
          and { project == prev, exitCode(checkOf(project)) == 1, witnessShadowed, invariants })
      .then(
        doSetRoot(
          ("", "x"),
          project.roots.get(("", "x")).with("m", project.roots.get(("", "x")).m.put("c", 4)),
          "c"))
      .expect(and { leavesAt(differencesOf(project), ("", "x"), Shadowed) == Set(), invariants })

  run shadowedKeyedFieldTest =
    start(P)
      .then(write)
      .then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("kk.p", 4).put("core.p", 4)), "kk.p"))
      .expect(
        and { leavesAt(differencesOf(project), ("", "m"), Shadowed) == Set("kk.p"), invariants })
      .then(write).expect(and {
        project == prev,
        leavesAt(differencesOf(project), ("a", "m"), Shadowed) == Set(),
        witnessShadowedKeyedField, witnessOtherKeyNotShadowed, invariants,
      })

  run shapeClashTest =
    start(P).then(write).then(doSetRoot(("", "m"), rootM.with("isList", false), "shape"))
      .expect(
        and { leavesAt(differencesOf(project), ("", "m"), Overwrite) == Set("[]"), invariants })
      .then(write)
        .expect(
          and {
            rootM.isList,
            rootM.l == [1, 9],
            report.overwritten == Set((("", "m"), "[]")),
            witnessShapeClash,
            invariants,
          })

  run keyedItemTest =
    start(P).then(write).then(doEditLibrary("std", 2)).then(write)
      .expect(and { aM.m.get("core.f") == 2, aM.m.get("core.p") == 4, invariants })

  run rootPathBelowTheFolderTest =
    start(P.with("decls", P.decls.put("", decl(Good(1), Set("fx"), Set("std"), RELS, Set()))))
      .then(write)
      .expect(
        and {
          project.roots.get(("a", "m2")).m == Map("k1" -> 1),
          witnessRootBelowFolder,
          invariants,
        })
      .then(doEditDecl("", decl(Good(1), Set("fx", "a"), Set("std"), RELS, Set()))).then(write)
      .expect(
        and { g.refusal == Set(PathOutside), project == prev, witnessRootUnderData, invariants })

  run symlinkedRootFileRefusesTest =
    start(P)
      .then(doLinkRoot(("", "m")))
      .then(write)
      .expect(
        and { g.refusal == Set(PathOutside), project == prev, witnessSymlinkRefused, invariants })

  run spliceOnlyTest =
    start(P)
      .then(write)
      .then(doRootText(("", "m")))
      .expect(and { differencesOf(project) == Set(), invariants })
      .then(doSetRoot(("", "m"), rootM.with("isEditable", false), "uneditable"))
      .expect(and { not(isRefused(g)), invariants })
      .then(doSetRoot(("", "m"), rootM.with("m", rootM.m.put("k1", 2)), "k1"))
      .then(write)
        .expect(
          and {
            g.refusal == Set(RootFileUneditable),
            project == prev,
            witnessUneditable,
            invariants,
          })

  run ignoredFilesTest =
    start(P).then(write).then(doIgnore("", ".DS_Store")).then(doIgnore("", "t1"))
      .expect(and { differencesOf(project) == Set(), invariants })
      .then(doEditGen("", "t1", JUNK))
        .expect(and { kinds(differencesOf(project)) == Set(("", "t1", Changed)), invariants })
      .then(write)
        .expect(
          and {
            project.gen.get("").keys().contains(".DS_Store"),
            project.gen.get("").get("t1") != JUNK,
            witnessIgnoredKept,
            witnessIgnoredGenerated,
            invariants,
          })
  run ignoredTempIsRemovedTest =
    start(P)
      .then(write)
      .then(doEditLibrary("std", 2))
      .then(doCrash(2, none, every))
      .then(doIgnore("", TEMP))
      .expect(and { kinds(differencesOf(project)).contains(("", TEMP, Extra)), invariants })
      .then(write).expect(and { not(project.gen.get("").keys().contains(TEMP)), invariants })

  run changedDuringWriteTest =
    start(P).then(write).then(doEditLibrary("std", 2))
      .then(doConcurrent(2, Root({ unit: "a", key: ("a", "m"), f: NO_ROOT })))
      .expect(
        and {
          aM.m.get("p") == 9,
          aM.m.get("k1") == 1,
          witnessChangedDuringWrite,
          witnessChangedRootDuringWrite,
          invariants,
        })
      .then(write)
        .expect(
          and {
            differencesOf(project) == Set(),
            aM.m.get("p") == 9,
            aM.m.get("k1") == 2,
            invariants,
          })

  run crashIsInvisibleAfterTheNextWriteTest =
    start(P).then(write).then(doEditLibrary("std", 2)).then(doCrash(2, half, every))
      .expect(
        and {
          rootM.m.get("k1") == 2,
          aM.m.get("k1") == 1,
          writeOf(project) == writeOf(prev),
          witnessCrashTemp,
          witnessCrashMix,
          invariants,
        })
      .then(write)
        .expect(
          and {
            differencesOf(project) == Set(),
            not(project.gen.get("a").keys().contains(TEMP)),
            invariants,
          })

  run crashesAndInputChangesTest =
    start(P).then(write).then(doEditLibrary("std", 2)).then(doCrash(2, half, none))
      .then(doToggle("", "r3")).then(doCrash(1, every, every))
      .then(doRemoveUnit("a")).then(write)
      .expect(and { differencesOf(project) == Set(), not(has(rootM.m, "k3")), invariants })

  run crashAfterACrashTest =
    start(P).then(write).then(doEditLibrary("std", 2)).then(doCrash(2, half, every))
      .then(doCrash(2, none, every)).expect(and { witnessTwoCrashes, invariants })
      .then(doToggle("", "r3")).expect(and { witnessCrashThenInputChange, invariants })
      .then(write).expect(and { differencesOf(project) == Set(), invariants })

  run unreadableRootFileRefusesTest =
    start(P)
      .then(write)
      .then(doSetRoot(("a", "l"), project.roots.get(("a", "l")).with("ok", false), "broken"))
      .expect(and { g.refusal == Set(RootFileUnreadable), witnessUnreadable, invariants })
      .then(write).expect(and { project == prev, invariants })

  pure def refusesWith(p: Project, c: Code): bool =
    generationOf(p).refusal == Set(c) and writeOf(p) == p and checkOf(p).refusal == Set(c)
  pure def withA(p: Project, c: Content): Project = p.with(
    "decls",
    p.decls.put("a", decl(c, Set(), Set("std"), MLX, Set())))
  run refusalsWriteNothingTest =
    start(P).then(write)
      .expect(and {
        refusesWith(withA(project, Failing), Findings),
        refusesWith(
          project.with(
            "decls",
            project.decls.put("a", decl(Misspelled, Set(), Set("std", "y"), MLX, Set()))),
          Findings),
        refusesWith(withA(project, Escaping), PathOutside),
        refusesWith(withA(project, RootInside), PathOutside),
        refusesWith(withA(project, TempNamed), PathWrittenTwice),
        refusesWith(withA(project, NullInToml), Unrenderable),
        refusesWith(
          project.with(
            "decls",
            project.decls.put("a", decl(Good(1), Set(), Set("std", "y"), MLX, Set()))),
          BookNotFound),
        refusesWith(project.with("links", Set("a")), PathOutside),
        refusesWith(
          project.with(
            "roots",
            project.roots.put(("a", "l"), project.roots.get(("a", "l")).with("ok", false))),
          RootFileUnreadable),
        refusesWith(
          project.with(
            "decls",
            project.decls.keys().exclude(Set("")).mapBy(k => project.decls.get(k))),
          NotAProject),
        invariants,
      })

  run fixtureIsNoUnitTest =
    start(P)
      .then(write)
      .then(doEditDecl("fx", decl(RootInside, Set(), Set("y"), RELS, Set())))
      .then(write)
      .expect(
        and {
          not(isRefused(g)),
          project.gen.get("fx") == GOLDEN,
          project.roots.get(("fx", "m")) == P.roots.get(("fx", "m")),
          invariants,
        })

  run narrowedExcludeMakesAUnitTest =
    start(
      P.with(
        "decls",
        P.decls.put("a", decl(Good(1), Set("a/b"), Set("std"), MLX, Set()))
          .put("a/b", decl(Good(1), Set(), Set("std"), Set("m"), Set())))
        .with("gen", P.gen.put("a/b", GOLDEN)))
      .then(write).expect(and { project.gen.get("a/b") == GOLDEN, invariants })
      .then(doEditDecl("a", decl(Good(1), Set(), Set("std"), MLX, Set()))).then(write)
      .expect(
        and {
          g.units.contains("a/b"),
          project.gen.get("a/b") != GOLDEN,
          project.roots.get(("a/b", "m")).m.get("k1") == 1,
          invariants,
        })

  run nestedIsRemovedTest =
    start(P).then(write).then(doAddGen("", "x/constitution.yaml", JUNK))
      .expect(
        and {
          g.units == Set("", "a"),
          kinds(differencesOf(project)) == Set(("", "x/constitution.yaml", Extra)),
          invariants,
        })
      .then(write)
        .expect(
          and {
            not(project.gen.get("").keys().contains("x/constitution.yaml")),
            witnessNestedRemoved,
            invariants,
          })

  run undeclaredBookIsNeverReadTest =
    start(P)
      .then(write)
      .then(doEditLibrary("y", 2))
      .expect(and { checkOf(project) == checkOf(prev), invariants })

  run symlinkedFolderRefusesTest =
    start(P).then(write).then(doLink("a/b")).expect(and { not(isRefused(g)), invariants })
      .then(doLink("a"))
        .then(write)
        .expect(and { g.refusal == Set(PathOutside), project == prev, invariants })

  pure def unitsAsListed(p: Project, listing: List[Loc]): Set[Loc] =
    listing.foldl(
      Set(),
      (acc, l) =>
        if (p.decls.keys().contains(l) and not(isCovered(p, acc, l))) acc.union(Set(l)) else acc)
  run listingOrderTest =
    val r = P.with(
      "decls",
      P.decls.put("a", decl(Good(1), Set("a/b"), Set("std"), MLX, Set()))
        .put("a/b", decl(Good(1), Set(), Set("std"), MLX, Set())))
    all {
      assert(unitsOf(r, LISTING) == unitsOf(r, reverse(LISTING))),
      assert(unitsOf(r, LISTING) == Set("", "a")),
      assert(unitsAsListed(r, reverse(LISTING)).contains("a/b")),
    }

  run listPlacementTest = all {
    assert(insertMissing([7, 2, 8], [1, 2, 3]) == [7, 1, 2, 3, 8]),
    assert(insertMissing([7, 8], [1, 2]) == [1, 2, 7, 8]),
    assert(keepInOrder([2, 7, 1, 2], [1, 2]) == [2, 7]),
  }
}
