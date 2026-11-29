---
id: mutmut
summary: mutmut measures Python's specs by the mutants they kill.
requires: [pytest, task-runner]
languages: [python]
governs: ["pyproject.toml"]
---

# mutmut

> The `mutmut` command runs mutation testing over the specs pytest runs.

mutmut sets no threshold, `mutmut run` exits 0 whatever survives, and it keeps its results in `mutants/`, which is ignored, so the gate is the `mutate` task: it runs `mutmut run`, then fails on every mutant `mutmut results` lists that the type checker did not refuse: one that survives, one no spec reaches, one that times out. `constitution` writes `[tool.mutmut]`: it mutates the whole of `src/` on every run, not only the lines a change touches, leaves out the files the coverage gate's `omit` leaves out, the modules of messages by `do_not_mutate` and the log calls by `do_not_mutate_patterns`, and drops a mutant the type checker refuses before any spec runs. mutmut runs pytest with `-x` and turns pytest-randomly off in each run itself, mutates only the code inside functions and methods, and runs only on POSIX systems.
