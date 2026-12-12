module structure_test {
  import structure.* from "../../quint/structure"

  pure val SHELF: Shelf = {
    books: Map(
      "std" -> { requires: Set() },
      "acme" -> { requires: Set({ book: "std", slice: "_code" }) },
      "lean" -> { requires: Set({ book: "std", slice: "" }) },
    ),
    chapters: Map(
      "javascript" -> { parent: Set(), requires: Set(), rank: 3 },
      "typescript" -> { parent: Set(), requires: Set("javascript"), rank: 3 },
      "react" -> { parent: Set(), requires: Set("typescript"), rank: 4 },
      "web" -> { parent: Set(), requires: Set(), rank: 1 },
      "web-http" -> { parent: Set("web"), requires: Set(), rank: 1 },
    ),
  }

  pure def rec(book: BookId, home: ChapterId, s: SliceName, w: Set[ChapterId]): Record =
    { book: book, home: home, slice: s, with: w, ruleConditions: Set() }

  run closureFollowsRequiresAndParentsTest = all {
    assert(closure(SHELF, Set("react")) == Set("core", "react", "typescript", "javascript")),
    assert(closure(SHELF, Set("web-http")) == Set("core", "web-http", "web")),
    assert(closure(SHELF, Set()) == Set("core")),
  }

  run conditionsHoldHomeAndWithTest =
    assert(conditions(SHELF, rec("std", "web-http", "_code", Set("typescript")))
           == Set("core", "web-http", "web", "typescript", "javascript"))

  run sliceSeesItsOwnSliceAndChapterLevelsTest = all {
    assert(
      seesPlace(
        SHELF,
        rec("std", "typescript", "_code", Set()),
        rec("std", "javascript", "_code", Set()))),
    assert(
      seesPlace(
        SHELF,
        rec("std", "typescript", "_code", Set()),
        rec("std", "javascript", "", Set()))),
    assert(
      not(
        seesPlace(
          SHELF,
          rec("std", "typescript", "_code", Set()),
          rec("std", "javascript", "_architecture", Set())))),
    assert(
      not(
        seesPlace(
          SHELF,
          rec("std", "javascript", "_code", Set()),
          rec("std", "typescript", "_code", Set())))),
  }

  run requiredBookShowsItsLevelsAndRequiredSlicesTest = all {
    assert(
      seesPlace(
        SHELF,
        rec("acme", "react", "_x", Set()),
        rec("std", "typescript", "_code", Set()))),
    assert(
      seesPlace(SHELF, rec("acme", "react", "_x", Set()), rec("std", "typescript", "", Set()))),
    assert(
      not(
        seesPlace(
          SHELF,
          rec("acme", "react", "_x", Set()),
          rec("std", "typescript", "_workflow", Set())))),
    assert(
      not(
        seesPlace(
          SHELF,
          rec("lean", "react", "_x", Set()),
          rec("std", "typescript", "_code", Set())))),
    assert(
      seesPlace(SHELF, rec("lean", "react", "_x", Set()), rec("std", "typescript", "", Set()))),
    assert(
      not(seesPlace(SHELF, rec("std", "react", "_code", Set()), rec("acme", "react", "", Set())))),
  }

  run withOfTheNamedRecordMustBeHeldTest = all {
    assert(
      not(
        inScope(
          SHELF,
          rec("std", "web", "_code", Set()),
          rec("std", "web", "", Set("typescript"))))),
    assert(
      inScope(
        SHELF,
        rec("std", "web", "_code", Set("typescript")),
        rec("std", "web", "", Set("typescript")))),
    assert(
      inScope(SHELF, rec("std", "react", "_code", Set()), rec("std", "web", "", Set("javascript")))
        == false),
  }

  pure val DECL: Declaration = {
    books: Set({ book: "std", slice: "_code" }),
    chapters: Set("react", "web-http"),
    offs: Set(("std", "off-rule")),
    lowers: Set(),
    offChapters: Set(("std", "web-http"), ("acme", "react")),
  }

  run ruleBindsWhereItsSliceAndConditionsAreHeldTest = all {
    assert(binds(SHELF, DECL, "r", rec("std", "typescript", "_code", Set()))),
    assert(binds(SHELF, DECL, "r", rec("std", "web", "_code", Set("javascript")))),
    assert(not(binds(SHELF, DECL, "r", rec("std", "typescript", "_workflow", Set())))),
    assert(not(binds(SHELF, DECL, "off-rule", rec("std", "typescript", "_code", Set())))),
    assert(not(binds(SHELF, DECL, "r", rec("std", "typescript", "_code", Set("python"))))),
    assert(not(binds(SHELF, DECL, "r", rec("std", "typescript", "", Set())))),
  }

  run ruleOfAChapterItsBookTurnsOffBindsNothingTest =
    assert(not(binds(SHELF, DECL, "r", rec("std", "web-http", "_code", Set()))))

  run chapterAnotherBookTurnsOffStillBindsTest =
    assert(binds(SHELF, DECL, "r", rec("std", "react", "_code", Set())))
}
