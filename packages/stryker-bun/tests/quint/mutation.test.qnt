module mutation_test {
  import mutation.* from "../../quint/mutation"

  action begin(b: Specs, s: str -> Specs): bool = all {
    baseline' = b,
    specs' = s,
    dryRun' = NotRun,
    phases' = WORKERS.mapBy(w => Down),
    pending' = MUTANTS,
    crashes' = MUTANTS.mapBy(m => 0),
    dryCrashes' = 0,
    verdicts' = Map(),
    liveRuns' = Set(),
    last' = { kind: Init, worker: "", mutant: "" },
    answer' = NoAnswer,
    calledOff' = false,
  }

  action completeTheDryRun(b: Specs, s: str -> Specs): bool =
    begin(b, s).then(start("w1")).then(start("w2")).then(beginDryRun("w1")).then(specsEnd("w1"))

  run mutantSortedByItsSpecsAndTheRunnersTimerTest =
    completeTheDryRun(Pass, Map("m1" -> Fail, "m2" -> Pass, "m3" -> Hang))
      .then(beginMutantRun("w1", "m1"))
      .then(specsEnd("w1"))
      .then(beginMutantRun("w1", "m2"))
      .then(specsEnd("w1"))
      .then(beginMutantRun("w1", "m3"))
      .then(runnerTimeout("w1"))
      .expect(and { witnessSortedEveryWay, invariants })

  run mutantRetriedOnANewRunnerBesideAnotherRunTest =
    completeTheDryRun(Pass, Map("m1" -> Pass, "m2" -> Fail, "m3" -> Pass))
      .then(beginMutantRun("w1", "m1"))
      .then(beginMutantRun("w2", "m2"))
      .then(crash("w1"))
      .then(retry("w1"))
      .expect(and { witnessRetriedBesideAnotherRun, invariants })

  run failedDryRunRunsNoMutantTest =
    completeTheDryRun(Fail, Map("m1" -> Fail, "m2" -> Pass, "m3" -> Pass))
      .then(dispose("w1"))
      .then(dispose("w2"))
      .expect(and { witnessDryRunFailedAndDisposed, invariants })

  run mutantErroredAfterTwoCrashesAndTimedOutByStrykerTest =
    completeTheDryRun(Pass, Map("m1" -> Hang, "m2" -> Pass, "m3" -> Unreached))
      .then(beginMutantRun("w1", "m1"))
      .then(strykerTimeout("w1"))
      .then(start("w1"))
      .then(beginMutantRun("w2", "m2"))
      .then(crash("w2"))
      .then(retry("w2"))
      .then(crash("w2"))
      .then(start("w2"))
      .then(beginMutantRun("w1", "m3"))
      .then(dispose("w1"))
      .then(dispose("w2"))
      .expect(and { witnessErroredAndTimedOutByStrykerThenDisposed, invariants })

  run crashLeavesNoRunOfItsWorkerBehindTest =
    completeTheDryRun(Pass, Map("m1" -> Hang, "m2" -> Hang, "m3" -> Pass))
      .then(beginMutantRun("w1", "m1"))
      .then(beginMutantRun("w2", "m2"))
      .then(crash("w1"))
      .expect(and { witnessCrashLeftOnlyTheOtherRun, invariants })

  run dryRunErroredAfterTwoCrashesRunsNoMutantTest =
    begin(Pass, Map("m1" -> Fail, "m2" -> Pass, "m3" -> Pass))
      .then(start("w1"))
      .then(start("w2"))
      .then(beginDryRun("w1"))
      .then(crash("w1"))
      .then(retry("w1"))
      .then(crash("w1"))
      .then(start("w1"))
      .then(dispose("w1"))
      .then(dispose("w2"))
      .expect(and { witnessDryRunErroredAfterTwoCrashes, invariants })
}
