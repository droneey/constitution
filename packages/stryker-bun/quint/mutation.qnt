// Why: Stryker sorts every mutant through the runners its workers hold, and tears down and builds
// again a worker that crashes or outlasts its time in the middle of the runs of the others; a case
// walks one order of these steps, and this model walks them all.
module mutation {
  // Why: a verdict hangs on what the specs that reach a mutant's file do with it active; the dry
  // run's only pass or fail.
  type Specs = Fail | Pass | Hang | Unreached
  type Verdict = Killed | Survived | TimedOut | Errored
  type DryRun = NotRun | InFlight | Complete | Failed | DryTimedOut | DryErrored
  type Phase = Down | Idle | DryRunning | DryRestarting | Running(str) | Restarting(str) | Disposed
  type StepKind = Init
                | Start
                | Retry
                | BeginDryRun
                | BeginMutantRun
                | SpecsEnd
                | RunnerTimeout
                | StrykerTimeout
                | Crash
                | Dispose
                | Stay
  type Step = { kind: StepKind, worker: str, mutant: str }
  // Why: Stryker drops the late answer of a runner it disposed of, so the runner's answers are kept
  // apart from the verdicts.
  type Answer = NoAnswer | DryAnswer(DryRun) | MutantAnswer(Verdict)

  pure val WORKERS: Set[str] = Set("w1", "w2")
  pure val MUTANTS: Set[str] = Set("m1", "m2", "m3")
  // Why: Stryker's RetryRejectedDecorator tries a run whose worker crashes twice, the dry run's as
  // well, then reports an error.
  pure val TRIES: int = 2

  var baseline: Specs
  var specs: str -> Specs
  var dryRun: DryRun
  var phases: str -> Phase
  var pending: Set[str]
  var crashes: str -> int
  var dryCrashes: int
  var verdicts: str -> Verdict
  // Why: every worker shares Stryker's one sandbox, so a `bun test` that outlives its run runs
  // beside the others there.
  var liveRuns: Set[str]
  var last: Step
  var answer: Answer
  // Why: a run is called off only by disposing of its runner,
  // which the code shows on the run's signal.
  var calledOff: bool

  pure def heldOf(phase: Phase): str = match phase {
    | Running(m) => m
    | Restarting(m) => m
    | _ => ""
  }

  pure def isRunning(phase: Phase): bool = match phase {
    | Running(_) => true
    | _ => false
  }

  pure def isRestarting(phase: Phase): bool = match phase {
    | Restarting(_) => true
    | _ => false
  }

  pure def isBusy(phase: Phase): bool =
    phase == DryRunning or phase == DryRestarting or isRunning(phase) or isRestarting(phase)

  pure def sortOf(s: Specs): Verdict = if (s == Fail) Killed else Survived

  // Why: Stryker runs no mutant once the dry run fails, times out or errs,
  // and disposes of every runner.
  def isDone: bool = and {
    dryRun == Failed
      or dryRun == DryTimedOut
      or dryRun == DryErrored
      or (dryRun == Complete and pending == Set()),
    WORKERS.forall(w => not(isBusy(phases.get(w)))),
  }

  action become(
    phase: str -> Phase,
    p: Set[str],
    c: str -> int,
    dc: int,
    v: str -> Verdict,
    d: DryRun,
    live: Set[str],
    s: Step,
    a: Answer,
    off: bool,
  ): bool = all {
    phases' = phase,
    pending' = p,
    crashes' = c,
    dryCrashes' = dc,
    verdicts' = v,
    dryRun' = d,
    liveRuns' = live,
    last' = s,
    answer' = a,
    calledOff' = off,
    baseline' = baseline,
    specs' = specs,
  }

  action start(w: str): bool = all {
    phases.get(w) == Down,
    become(phases.set(w, Idle), pending, crashes, dryCrashes, verdicts, dryRun, liveRuns,
      { kind: Start, worker: w, mutant: "" }, NoAnswer, false),
  }

  // Why: Stryker's recovery builds a new runner and runs on it again the run whose worker crashed.
  action retry(w: str): bool = {
    val phase = phases.get(w)
    val m = heldOf(phase)
    all {
      phase == DryRestarting or isRestarting(phase),
      become(
        phases.set(w, if (phase == DryRestarting) DryRunning else Running(m)),
        pending, crashes, dryCrashes, verdicts, dryRun, liveRuns.union(Set(w)),
        { kind: Retry, worker: w, mutant: m }, NoAnswer, false,
      ),
    }
  }

  action beginDryRun(w: str): bool = all {
    phases.get(w) == Idle,
    dryRun == NotRun,
    become(
      phases.set(w, DryRunning),
      pending,
      crashes,
      dryCrashes,
      verdicts,
      InFlight,
      liveRuns.union(Set(w)),
      { kind: BeginDryRun, worker: w, mutant: "" },
      NoAnswer,
      false),
  }

  // Why: a mutant no spec reaches runs no spec,
  // so the runner answers at once and starts no `bun test`.
  action beginMutantRun(w: str, m: str): bool = all {
    phases.get(w) == Idle,
    dryRun == Complete,
    pending.contains(m),
    val step = { kind: BeginMutantRun, worker: w, mutant: m }
    if (specs.get(m) == Unreached)
      become(
        phases,
        pending.exclude(Set(m)),
        crashes,
        dryCrashes,
        verdicts.put(m, Survived),
        dryRun,
        liveRuns,
        step,
        MutantAnswer(Survived),
        false)
    else
      become(
        phases.set(w, Running(m)),
        pending.exclude(Set(m)),
        crashes,
        dryCrashes,
        verdicts,
        dryRun,
        liveRuns.union(Set(w)),
        step,
        NoAnswer,
        false),
  }

  action specsEnd(w: str): bool = {
    val phase = phases.get(w)
    val m = heldOf(phase)
    val step = { kind: SpecsEnd, worker: w, mutant: m }
    val live = liveRuns.exclude(Set(w))
    all {
      phase == DryRunning or (isRunning(phase) and specs.get(m) != Hang),
      if (phase == DryRunning) {
        val ended = if (baseline == Pass) Complete else Failed
        become(
          phases.set(w, Idle),
          pending,
          crashes,
          dryCrashes,
          verdicts,
          ended,
          live,
          step,
          DryAnswer(ended),
          false)
      } else {
        val verdict = sortOf(specs.get(m))
        become(
          phases.set(w, Idle),
          pending,
          crashes,
          dryCrashes,
          verdicts.put(m, verdict),
          dryRun,
          live,
          step,
          MutantAnswer(verdict),
          false)
      },
    }
  }

  // Why: the runner's own timer ends slow specs too, ones that would pass or fail.
  action runnerTimeout(w: str): bool = {
    val phase = phases.get(w)
    val m = heldOf(phase)
    val step = { kind: RunnerTimeout, worker: w, mutant: m }
    val live = liveRuns.exclude(Set(w))
    all {
      phase == DryRunning or isRunning(phase),
      if (phase == DryRunning)
        become(phases.set(w, Idle), pending, crashes, dryCrashes, verdicts, DryTimedOut, live, step,
          DryAnswer(DryTimedOut), false)
      else
        become(
          phases.set(w, Idle),
          pending,
          crashes,
          dryCrashes,
          verdicts.put(m, TimedOut),
          dryRun,
          live,
          step,
          MutantAnswer(TimedOut),
          false),
    }
  }

  // Why: Stryker's TimeoutDecorator, started first, reports the timeout itself and disposes of the
  // runner, which calls off its `bun test`; Stryker drops the runner's late answer.
  action strykerTimeout(w: str): bool = {
    val phase = phases.get(w)
    val m = heldOf(phase)
    val step = { kind: StrykerTimeout, worker: w, mutant: m }
    val live = liveRuns.exclude(Set(w))
    all {
      phase == DryRunning or isRunning(phase),
      if (phase == DryRunning)
        become(
          phases.set(w, Down),
          pending,
          crashes,
          dryCrashes,
          verdicts,
          DryTimedOut,
          live,
          step,
          NoAnswer,
          true)
      else
        become(
          phases.set(w, Down),
          pending,
          crashes,
          dryCrashes,
          verdicts.put(m, TimedOut),
          dryRun,
          live,
          step,
          NoAnswer,
          true),
    }
  }

  // Why: a worker's process that dies leaves no runner to dispose of;
  // its `bun test` sees the worker's end of its standard input close and ends with it,
  // before Stryker has built the worker again.
  action crash(w: str): bool = {
    val phase = phases.get(w)
    val m = heldOf(phase)
    val step = { kind: Crash, worker: w, mutant: m }
    val live = liveRuns.exclude(Set(w))
    all {
      phase == DryRunning or isRunning(phase),
      if (phase == DryRunning) {
        val tried = dryCrashes + 1
        if (tried < TRIES)
          become(
            phases.set(w, DryRestarting),
            pending,
            crashes,
            tried,
            verdicts,
            dryRun,
            live,
            step,
            NoAnswer,
            false)
        else
          become(
            phases.set(w, Down),
            pending,
            crashes,
            tried,
            verdicts,
            DryErrored,
            live,
            step,
            NoAnswer,
            false)
      } else {
        val tried = crashes.get(m) + 1
        if (tried < TRIES)
          become(
            phases.set(w, Restarting(m)),
            pending,
            crashes.set(m, tried),
            dryCrashes,
            verdicts,
            dryRun,
            live,
            step,
            NoAnswer,
            false)
        else
          become(
            phases.set(w, Down),
            pending,
            crashes.set(m, tried),
            dryCrashes,
            verdicts.put(m, Errored),
            dryRun,
            live,
            step,
            NoAnswer,
            false)
      },
    }
  }

  action dispose(w: str): bool = all {
    phases.get(w) == Idle,
    isDone,
    become(phases.set(w, Disposed), pending, crashes, dryCrashes, verdicts, dryRun, liveRuns,
      { kind: Dispose, worker: w, mutant: "" }, NoAnswer, false),
  }

  action stay: bool = all {
    WORKERS.forall(w => phases.get(w) == Disposed),
    become(phases, pending, crashes, dryCrashes, verdicts, dryRun, liveRuns,
      { kind: Stay, worker: "", mutant: "" }, NoAnswer, false),
  }

  action init = all {
    nondet failing = 0.to(3).oneOf()
    baseline' = if (failing == 0) Fail else Pass,
    nondet drawn = MUTANTS.setOfMaps(Set(Fail, Pass, Hang, Unreached)).oneOf()
    specs' = drawn,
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

  action step = any {
    stay,
    nondet w = WORKERS.oneOf()
    any {
      start(w),
      retry(w),
      beginDryRun(w),
      specsEnd(w),
      runnerTimeout(w),
      strykerTimeout(w),
      crash(w),
      dispose(w),
      nondet m = MUTANTS.oneOf()
      beginMutantRun(w, m),
    },
  }

  val isEverySortTrue = verdicts.keys().forall(m => match verdicts.get(m) {
    | Killed => specs.get(m) == Fail
    | Survived => specs.get(m) == Pass or specs.get(m) == Unreached
    | TimedOut => specs.get(m) != Unreached
    | Errored => crashes.get(m) == TRIES
  })

  val isEachMutantInOnePlace = MUTANTS.forall(m =>
    (if (pending.contains(m)) 1 else 0)
      + (if (verdicts.keys().contains(m)) 1 else 0)
      + WORKERS.filter(w => heldOf(phases.get(w)) == m).size()
      == 1
  )

  val isNoMutantRunBeforeTheDryRun = dryRun != Complete
    implies (pending == MUTANTS and verdicts.keys() == Set())

  val isEveryMutantSortedOnceDisposed =
    (dryRun == Complete and WORKERS.forall(w => phases.get(w) == Disposed))
      implies verdicts.keys() == MUTANTS

  val isNoRunLeftBehind = liveRuns
    == WORKERS.filter(w => phases.get(w) == DryRunning or isRunning(phases.get(w)))

  val invariants = and {
    isEverySortTrue,
    isEachMutantInOnePlace,
    isNoMutantRunBeforeTheDryRun,
    isEveryMutantSortedOnceDisposed,
    isNoRunLeftBehind,
  }

  val witnessSortedEveryWay = Set(Killed, Survived, TimedOut)
    .subseteq(verdicts.keys().map(m => verdicts.get(m)))

  val witnessRetriedBesideAnotherRun = and {
    WORKERS.exists(w => isRunning(phases.get(w)) and crashes.get(heldOf(phases.get(w))) == 1),
    WORKERS.forall(w => isRunning(phases.get(w))),
  }

  val witnessDryRunFailedAndDisposed = dryRun == Failed
    and WORKERS.forall(w => phases.get(w) == Disposed)

  val witnessErroredAndTimedOutByStrykerThenDisposed = and {
    dryRun == Complete,
    WORKERS.forall(w => phases.get(w) == Disposed),
    verdicts.keys().exists(m => verdicts.get(m) == Errored),
    verdicts.keys().exists(m => verdicts.get(m) == TimedOut),
  }

  val witnessCrashLeftOnlyTheOtherRun = and {
    last.kind == Crash,
    WORKERS.exists(w => isRunning(phases.get(w))),
    liveRuns.size() == 1,
  }

  val witnessDryRunErroredAfterTwoCrashes = dryRun == DryErrored
    and WORKERS.forall(w => phases.get(w) == Disposed)
}
