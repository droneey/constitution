module laws_test {
  import structure.* from "../../quint/structure"
  import values.* from "../../quint/values"
  import laws.* from "../../quint/laws"

  pure val SHELF: Shelf = {
    books: Map(
      "std" -> { requires: Set() },
      "acme" -> { requires: Set({ book: "std", slice: "_code" }) }),
    chapters: Map(
      "javascript" -> { parent: Set(), requires: Set(), rank: 3 },
      "typescript" -> { parent: Set(), requires: Set("javascript"), rank: 3 },
      "react" -> { parent: Set(), requires: Set("typescript"), rank: 4 },
      "web" -> { parent: Set(), requires: Set(), rank: 1 },
      "web-http" -> { parent: Set("web"), requires: Set(), rank: 1 },
      "python" -> { parent: Set(), requires: Set(), rank: 3 },
    ),
  }

  pure def rec(book: BookId, home: ChapterId, s: SliceName, w: Set[ChapterId]): Record =
    { book: book, home: home, slice: s, with: w, ruleConditions: Set() }

  pure def key(kind: str, id: str): Key = { kind: kind, id: id }

  pure def rule(
    level: Level,
    about: ConceptId,
    ft: str,
    tightens: Set[RuleId],
    params: Set[str]): Rule =
    {
      level: level,
      about: about,
      role: None,
      rolePos: None,
      factType: ft,
      tightens: tightens,
      params: params,
    }

  pure val EMPTY: Model = {
    shelf: SHELF,
    records: Map(),
    refs: Set(),
    genus: Map(),
    partOf: Map(),
    rules: Map(),
    parameters: Map(),
    sets: Map(), concepts: { home: Map(), place: Map() },
  }

  pure def codes(fs: Set[Finding]): Set[str] = fs.map(f => f.code)

  run requiresLawsTest =
    val bad = SHELF.with("chapters", SHELF.chapters
      .put("javascript", { parent: Set(), requires: Set("typescript", "react"), rank: 3 })
      .put("web-http", { parent: Set("web"), requires: Set("web"), rank: 1 })
      .put("typescript", { parent: Set(), requires: Set("javascript", "react"), rank: 3 }))
    all {
    assert(codes(lawsD(SHELF)) == Set()),
    assert(
      codes(lawsD(bad))
        == Set("against-the-chain", "requires-parent", "requires-cycle", "requires-redundant")),
    }

  run requiresRedundantThroughTheParentTest =
    val nested = SHELF.with("chapters", SHELF.chapters
      .put("react-dom", { parent: Set("react"), requires: Set("javascript"), rank: 4 }))
    assert(
      lawsD(nested)
        == Set(finding("D", "requires-redundant", "react-dom", ["javascript", "react"])))

  run declarationHoldsWhatItsChaptersRequireTest =
    val d = {
      books: Set(),
      chapters: Set("react", "typescript", "javascript"),
      offs: Set(),
      lowers: Set(),
      offChapters: Set(),
    }
    all {
    assert(requiresUnmet(SHELF, "app", d) == Set()),
    assert(requiresUnmet(SHELF, "app", d.with("chapters", Set("react"))) ==
      Set(finding("D", "requires-unmet", "app", ["react", "typescript"]))),
    }

  run genusAndWholeCyclesTest =
    val m = EMPTY.with("genus", Map("a" -> Set("b"), "b" -> Set("a"), "c" -> Set("b")))
                 .with(
                   "partOf",
                   Map("folder-module" -> Set("folder-module"), "x" -> Set("y"), "y" -> Set("x")))
    all {
    assert(codes(lawsV3(m)) == Set("genus-cycle", "part-cycle")),
    assert(lawsV3(m).filter(f => f.code == "genus-cycle")
           == Set(
             finding("V3", "genus-cycle", "a", ["b"]),
             finding("V3", "genus-cycle", "b", ["a"]))),
    assert(lawsV3(m).filter(f => f.code == "part-cycle").map(f => f.subject) == Set("x", "y")),
    assert(lawsV3(EMPTY.with("partOf", Map("folder-module" -> Set("folder-module")))) == Set()),
    }

  pure val SCOPED_RECORDS: Model = EMPTY.with("records", Map(
    key("rule", "r") -> rec("std", "typescript", "_code", Set()),
    key("concept", "component") -> rec("std", "react", "", Set()),
    key("concept", "module") -> rec("std", "javascript", "", Set()),
    key("concept", "page") -> rec("std", "javascript", "", Set("web")),
  ))

  run referenceOutsideScopeTest = all {
    assert(
      lawS(
        SCOPED_RECORDS.with(
          "refs",
          Set({ from: key("rule", "r"), to: key("concept", "module"), via: "about" })))
        == Set()),
    assert(
      lawS(
        SCOPED_RECORDS.with(
          "refs",
          Set({ from: key("rule", "r"), to: key("concept", "component"), via: "bold" })))
        == Set(
          finding("S", "refers-outside-scope", "r", ["bold", "component"])
            .with("place", Some({ book: "", chapter: "react", slice: "" })))),
  }

  run tighteningLiesOutsideTheScopeLawTest =
    assert(
      lawS(
        SCOPED_RECORDS.with(
          "refs",
          Set({ from: key("rule", "r"), to: key("concept", "component"), via: "tightens" })))
        == Set())

  run namedRecordsWithMustBeHeldByTheReaderTest =
    assert(
      lawS(
        SCOPED_RECORDS.with(
          "refs",
          Set({ from: key("rule", "r"), to: key("concept", "page"), via: "about" })))
        == Set(finding("S", "refers-outside-scope", "r", ["about", "page", "web"])))

  run recordLiesInTheMostSpecificOfItsChaptersTest =
    val m = EMPTY.with("records", Map(
      key("concept", "ok") -> rec("std", "react", "", Set("web")),
      key("concept", "up") -> rec("std", "web", "", Set("react")),
      key("fact-type", "deeper") -> rec("std", "web", "", Set("web-http")),
      key("rule", "left-to-the-placement-law") -> rec("std", "web", "_code", Set("react")),
    ))
    all {
    assert(lawMisplaced(m).map(f => f.subject) == Set("up", "deeper")),
    }

  run withNamesNoChapterItsHomeOrAnotherItemGivesTest =
    val m = EMPTY.with("records", Map(
      key("rule", "ok") -> rec("std", "react", "_code", Set("web")),
      key("rule", "own") -> rec("std", "react", "_code", Set("javascript")),
      key("rule", "pair") -> rec("std", "web", "_code", Set("typescript", "javascript")),
      key("rule", "parent") -> rec("std", "web-http", "_code", Set("web")),
    ))
    all {
    assert(lawWithImplied(m).map(f => f.subject) == Set("own", "pair", "parent")),
    }

  run tightensLawsTest =
    val m = EMPTY
      .with("genus", Map("controller" -> Set("class")))
      .with("records", Map(
        key("rule", "parent") -> rec("std", "typescript", "_code", Set()),
        key("rule", "child") -> rec("std", "react", "_code", Set()),
        key("rule", "wide") -> rec("std", "web", "_code", Set()),
        key("rule", "loop") -> rec("std", "typescript", "_code", Set()),
      ))
      .with("rules", Map(
        "parent" -> rule(Must, "class", "f", Set(), Set()),
        "child" -> rule(Must, "controller", "f", Set("parent"), Set()),
        "wide" -> rule(Should, "module", "g", Set("parent"), Set()),
        "loop" -> rule(Must, "class", "f", Set("loop"), Set()),
      ))
    all {
    assert(lawsP3(m).filter(f => f.subject == "child") == Set()),
    assert(codes(lawsP3(m).filter(f => f.subject == "wide"))
           == Set("level-weaker", "fact-type-differs", "concept-not-a-kind", "when-wider")),
    assert(codes(lawsP3(m).filter(f => f.subject == "loop")) == Set("cycle")),
    }

  pure val ROLE_RECORDS: Model = EMPTY.with("records", Map(
    key("rule", "parent") -> rec("std", "typescript", "_code", Set()),
    key("rule", "child") -> rec("std", "react", "_code", Set()),
  ))
  pure val ROLE_PARENT: Rule = rule(Must, "class", "f", Set(), Set())
    .with("role", Some("caller"))
    .with("rolePos", Some(0))
  pure val ROLE_CHILD: Rule = rule(Must, "class", "f", Set("parent"), Set())

  run tightensKeepsTheRoleTest =
    assert(lawsP3(ROLE_RECORDS.with("rules", Map("parent" -> ROLE_PARENT,
                                                 "child" -> ROLE_CHILD.with("role", Some("callee"))
                                                   .with("rolePos", Some(1)))))
           == Set(finding("P3", "role-differs", "child", ["parent", "callee", "caller"])))

  run tightensMayRenameTheRoleInItsPositionTest =
    assert(lawsP3(ROLE_RECORDS.with("rules", Map("parent" -> ROLE_PARENT,
                                                 "child" -> ROLE_CHILD.with("role", Some("callee"))
                                                   .with("rolePos", Some(0)))))
           == Set())

  run ruleWithNoRoleKeepsAnyTest =
    assert(
      lawsP3(ROLE_RECORDS.with("rules", Map("parent" -> ROLE_PARENT, "child" -> ROLE_CHILD)))
        == Set())

  run whenWiderReadsTheTargetsOwnChaptersTest =
    val m = EMPTY
      .with("records", Map(
        key("rule", "target") -> rec("std", "react", "_code", Set()),
        key("rule", "rule") -> rec("std", "react", "_code", Set()),
        key("rule", "general") -> rec("std", "core", "_code", Set()),
      ))
      .with("rules", Map(
        "target" -> rule(Must, "class", "f", Set(), Set()),
        "rule" -> rule(Must, "class", "f", Set("target"), Set()),
        "general" -> rule(Must, "class", "f", Set("target"), Set()),
      ))
    all {
    assert(lawsP3(m).filter(f => f.subject == "rule") == Set()),
    assert(
      lawsP3(m).filter(f => f.subject == "general")
        == Set(finding("P3", "when-wider", "general", ["target", "react"]))),
    }

  pure val MAXP: Parameter = { tighten: Lower, default: Set(Num(4)) }
  pure val WORD: Parameter = { tighten: Unordered, default: Set(Text("create")) }

  pure def s(book: BookId, ch: ChapterId, v: Value, ins: Set[ConceptId]): Setter =
    { book: book, chapter: ch, value: v, holdsIn: ins }

  pure val MAX_MODEL: Model = EMPTY.with("parameters", Map("max" -> MAXP))

  run setWithoutEffectTest =
    assert(
      setWithoutEffect(
        MAX_MODEL.with("sets", Map("max" -> Set(s("std", "typescript", Num(2), Set())))),
        "max")
        == Set())

  run valueLooserThanTheDefaultAddsNothingToItTest =
    assert(
      setWithoutEffect(
        MAX_MODEL.with("sets", Map("max" -> Set(s("std", "typescript", Num(6), Set())))),
        "max")
        == Set(finding("P4", "set-without-effect", "typescript", ["max", "default"])))

  run valueLooserThanARequiredChaptersAddsNothingToItTest =
    assert(
      setWithoutEffect(
        MAX_MODEL.with(
          "sets",
          Map(
            "max" -> Set(
              s("std", "javascript", Num(2), Set()),
              s("std", "typescript", Num(3), Set())))),
        "max")
        == Set(finding("P4", "set-without-effect", "typescript", ["max", "javascript"])))

  run valueEqualToTheValueInForceRestatesItTest =
    assert(
      setWithoutEffect(
        MAX_MODEL.with(
          "sets",
          Map(
            "max" -> Set(
              s("std", "javascript", Num(2), Set()),
              s("std", "typescript", Num(2), Set())))),
        "max")
        == Set())

  pure val CLASH_DECLARATION: Declaration = {
    books: Set({ book: "std", slice: "_code" }),
    chapters: Set("typescript", "python"),
    offs: Set(),
    lowers: Set(),
    offChapters: Set(),
  }
  pure val CLASH_MODEL: Model = EMPTY.with("parameters", Map("word" -> WORD))
    .with("concepts", { home: Map("ts-file" -> "typescript", "py-file" -> "python"),
                        place: Map("ts-file" -> Set("a.ts"), "py-file" -> Set("b.py")) })
  pure val CORE_READERS: Set[Set[ChapterId]] = Set(Set("core"))

  run setClashWhereNothingRanksAndPlacesMeetTest =
    assert(
      setClash(
        CLASH_MODEL.with(
          "sets",
          Map(
            "word" -> Set(
              s("std", "typescript", Text("a"), Set()),
              s("std", "python", Text("b"), Set())))),
        "app",
        CLASH_DECLARATION,
        "word",
        CORE_READERS)
        .size()
        == 1)

  run noSetClashWherePlacesNeverMeetTest =
    assert(
      setClash(
        CLASH_MODEL.with(
          "sets",
          Map(
            "word" -> Set(
              s("std", "typescript", Text("a"), Set("ts-file")),
              s("std", "python", Text("b"), Set("py-file"))))),
        "app",
        CLASH_DECLARATION,
        "word",
        CORE_READERS)
        == Set())

  run noSetClashBetweenSettersRankedByLayerTest =
    assert(setClash(CLASH_MODEL.with("sets", Map("word" -> Set(s("std", "web", Text("a"), Set()),
                                                               s(
                                                                 "std",
                                                                 "python",
                                                                 Text("b"),
                                                                 Set())))),
                    "app",
                    CLASH_DECLARATION.with("chapters", Set("web", "python")),
                    "word",
                    CORE_READERS) == Set())

  run noSetClashWhereNoReaderBindsTest =
    assert(
      setClash(
        CLASH_MODEL.with(
          "sets",
          Map(
            "word" -> Set(
              s("std", "typescript", Text("a"), Set()),
              s("std", "python", Text("b"), Set())))),
        "app",
        CLASH_DECLARATION,
        "word",
        Set(Set("react")))
        == Set())

  run valueUnsetWhereABindingRuleReadsANullParameterTest =
    val d = {
      books: Set({ book: "std", slice: "_code" }),
      chapters: Set("typescript"),
      offs: Set(),
      lowers: Set(),
      offChapters: Set(),
    }
    val m = EMPTY
      .with("parameters", Map("budget" -> { tighten: Lower, default: Set() }))
      .with("records", Map(key("rule", "r") -> rec("std", "typescript", "_code", Set())))
      .with("rules", Map("r" -> rule(Must, "module", "f", Set(), Set("budget"))))
    all {
    assert(valueUnset(m, "app", d) == Set(finding("P4", "value-unset", "app", ["r", "budget"]))),
    assert(
      valueUnset(
        m.with("sets", Map("budget" -> Set(s("std", "typescript", Num(5), Set())))),
        "app",
        d)
        == Set()),
    assert(valueUnset(m, "app", d.with("offs", Set(("std", "r")))) == Set()),
    }

  pure val OVERRIDE_MODEL: Model = EMPTY
    .with("records", Map(
      key("rule", "r") -> rec("std", "typescript", "_code", Set()),
      key("rule", "other-slice") -> rec("std", "javascript", "_workflow", Set()),
      key("rule", "p") -> rec("std", "react", "_code", Set()),
    ))
    .with("rules", Map(
      "r" -> rule(Must, "c", "f", Set("other-slice"), Set()),
      "other-slice" -> rule(Must, "c", "f", Set(), Set()),
      "p" -> rule(Must, "c", "f", Set(), Set()),
    ))
  pure val OVERRIDE_DECLARATION: Declaration = {
    books: Set({ book: "std", slice: "_code" }),
    chapters: Set("typescript"),
    offs: Set(("std", "r"), ("std", "p")),
    lowers: Set(), offChapters: Set(),
  }
  pure val TYPESCRIPT_TURNED_OFF: Declaration = OVERRIDE_DECLARATION.with(
    "offChapters",
    Set(("std", "typescript")))

  run tightensTargetSeenAndOverrideThatBindsTest = all {
    assert(
      tightensOutsideScope(OVERRIDE_MODEL)
        == Set(
          finding("A2", "tightens-outside-scope", "r", ["other-slice"])
            .with("place", Some({ book: "", chapter: "javascript", slice: "_workflow" })))),
    assert(overrideBindsNothing(OVERRIDE_MODEL, "app", OVERRIDE_DECLARATION)
           == Set(finding("A2", "override-binds-nothing", "app", ["p"]))),
  }

  run overrideOfARuleInATurnedOffChapterIsAFindingTest =
    assert(overrideInOffChapter(OVERRIDE_MODEL, "app", TYPESCRIPT_TURNED_OFF)
           == Set(finding("R0", "override-in-off-chapter", "app", ["r"])))

  run chapterAnotherBookTurnsOffLeavesTheOverrideTest =
    assert(
      overrideInOffChapter(
        OVERRIDE_MODEL,
        "app",
        OVERRIDE_DECLARATION.with("offChapters", Set(("acme", "typescript"))))
        == Set())

  run turnedOffChapterMakesNoOverrideBindNothingTest =
    assert(overrideBindsNothing(OVERRIDE_MODEL, "app", TYPESCRIPT_TURNED_OFF)
           == Set(finding("A2", "override-binds-nothing", "app", ["p"])))
}
