# Bun test

> Governs mutation testing over specs that `bun test` runs.

## General

### stryker-runs-each-mutant-through-bun-test → every-mutant-killed · MUST

Stryker runs each mutant through its `command` runner as `bun --config=./bunfig.mutation.toml test --bail`, with no coverage analysis of its own.

#### Why

No runner of Stryker's own drives `bun test`, so the `command` runner is the one that runs the specs as Bun runs them; `bunfig.mutation.toml` keeps the end-to-end specs out of each run, `--bail` stops it at the first failure, which is all a killed mutant needs, and the `command` runner reports no coverage, so `coverageAnalysis` other than `off` only fails the run.

#### Examples

```json title="Avoid"
{
  "testRunner": "command",
  "commandRunner": { "command": "bun test" },
  "coverageAnalysis": "perTest"
}
```

```json title="Prefer"
{
  "testRunner": "command",
  "commandRunner": { "command": "bun --config=./bunfig.mutation.toml test --bail" },
  "coverageAnalysis": "off"
}
```
