---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: exit-code}
with: [contracts]
tightens: null
---

Every **exit code**, a **shared format** for the scripts that branch on it, keeps the meaning it was released with, never reused for another outcome.

## Why

Scripts branch on the exit codes, and a code that changes its meaning sends them down the wrong branch at the next upgrade without a word.

## Examples

```ts title="Avoid"
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  ChangesFound = 3, // meant "store locked" in 1.x
  Defect = 70,
  Interrupted = 130,
}
```

```ts title="Prefer"
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  /** @deprecated Since 2.0: no run ends with it, and no outcome takes it again. */
  StoreLocked = 3,
  ChangesFound = 4,
  Defect = 70,
  Interrupted = 130,
}
```
