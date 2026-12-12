module values_test {
  import structure.* from "../../quint/structure"
  import values.* from "../../quint/values"

  pure val SHELF: Shelf = {
    books: Map(
      "std" -> { requires: Set() },
      "acme" -> { requires: Set({ book: "std", slice: "_code" }) }),
    chapters: Map(
      "typescript" -> { parent: Set(), requires: Set(), rank: 3 },
      "python" -> { parent: Set(), requires: Set(), rank: 3 },
      "web" -> { parent: Set(), requires: Set(), rank: 1 },
      "web-http" -> { parent: Set("web"), requires: Set(), rank: 1 },
    ),
  }

  pure val CS: Concepts = {
    home: Map("test-file" -> "core", "py-file" -> "python"),
    place: Map("test-file" -> Set("a.test.ts", "b_test.py"), "py-file" -> Set("b_test.py", "c.py")),
  }

  pure val MAXP: Parameter = { tighten: Lower, default: Set(Num(4)) }
  pure val WORD: Parameter = { tighten: Unordered, default: Set(Text("create")) }

  pure def s(book: BookId, ch: ChapterId, v: Value, ins: Set[ConceptId]): Setter =
    { book: book, chapter: ch, value: v, holdsIn: ins }

  run orderedValueIsTheStrictestTest = all {
    assert(combine(Lower, Set(Num(4), Num(2), Num(3))) == Set(Num(2))),
    assert(combine(Higher, Set(Num(4), Num(2))) == Set(Num(4))),
    assert(
      combine(Subset, Set(Items(Set("is", "has", "can")), Items(Set("is", "has"))))
        == Set(Items(Set("is", "has")))),
    assert(combine(Superset, Set(Items(Set("a")), Items(Set("b")))) == Set(Items(Set("a", "b")))),
    assert(combine(Lower, Set(Text("x"))) == Set()),
  }

  run orderedSetterTightensTheDefaultWhereItReachesTest =
    assert(
      inForce(
        SHELF,
        CS,
        MAXP,
        Set(s("std", "typescript", Num(2), Set())),
        Set("typescript"),
        Set("typescript"),
        Set())
        == Set(Num(2)))

  run looserValueNeverLoosensTheDefaultTest =
    assert(
      inForce(
        SHELF,
        CS,
        MAXP,
        Set(s("std", "typescript", Num(9), Set())),
        Set("typescript"),
        Set("typescript"),
        Set())
        == Set(Num(4)))

  run setterTheUnitDoesNotDeclareReachesNobodyTest =
    assert(
      inForce(
        SHELF,
        CS,
        MAXP,
        Set(s("std", "python", Num(2), Set())),
        Set("typescript"),
        Set("typescript"),
        Set())
        == Set(Num(4)))

  run declaredValueWithAPlaceReachesOnlyItsFilesTest = all {
    assert(
      inForce(
        SHELF,
        CS,
        MAXP,
        Set(s("std", "python", Num(2), Set("py-file"))),
        Set("typescript"),
        Set("typescript", "python"),
        Set("c.py"))
        == Set(Num(2))),
    assert(
      inForce(
        SHELF,
        CS,
        MAXP,
        Set(s("std", "python", Num(2), Set("py-file"))),
        Set("typescript"),
        Set("typescript", "python"),
        Set("a.test.ts"))
        == Set(Num(4))),
  }

  run valueReadForNoFileReachesByItsChapterTest =
    assert(inForce(SHELF, CS, MAXP, Set(s("std", "web", Num(3), Set("py-file"))), Set("python"),
                   Set("python", "web"), Set()) == Set(Num(3)))

  run laterLayerHoldsOverAnEarlierOneTest =
    assert(
      inForce(
        SHELF,
        CS,
        WORD,
        Set(s("std", "web", Text("make"), Set()), s("std", "typescript", Text("build"), Set())),
        Set("typescript", "web"),
        Set("typescript", "web"),
        Set())
        == Set(Text("build")))

  run deeperFolderHoldsOverItsParentTest =
    assert(
      inForce(
        SHELF,
        CS,
        WORD,
        Set(s("std", "web", Text("make"), Set()), s("std", "web-http", Text("new"), Set())),
        Set("web-http"),
        Set("web-http"),
        Set())
        == Set(Text("new")))

  run bookHoldsOverTheBookItRequiresTest =
    assert(
      inForce(
        SHELF,
        CS,
        WORD,
        Set(s("acme", "web", Text("make"), Set()), s("std", "typescript", Text("build"), Set())),
        Set("typescript", "web"),
        Set("typescript", "web"),
        Set())
        == Set(Text("make")))

  run unrankedSettersBothHoldTest =
    assert(
      inForce(
        SHELF,
        CS,
        WORD,
        Set(s("std", "typescript", Text("a"), Set()), s("std", "python", Text("b"), Set())),
        Set("typescript", "python"),
        Set("typescript", "python"),
        Set())
        == Set(Text("a"), Text("b")))

  run noSetterLeavesTheDefaultTest =
    assert(
      inForce(SHELF, CS, WORD, Set(), Set("typescript"), Set("typescript"), Set())
        == Set(Text("create")))

  run nullDefaultLeavesNoValueUntilSetTest =
    assert(
      inForce(
        SHELF,
        CS,
        { tighten: Unordered, default: Set() },
        Set(),
        Set("typescript"),
        Set("typescript"),
        Set())
        == Set())
}
