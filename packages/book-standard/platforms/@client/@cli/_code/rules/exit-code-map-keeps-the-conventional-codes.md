---
level: must
fact-type: set-has-member
about:
  role: set
  concept: map-of-exit-codes
with: []
tightens: null
---

Every **program**'s **map of exit codes** follows the conventional codes. 0 is success, and every other code is a **failure** or an outcome a caller branches on, each such outcome with a code of its own. 2 is a usage **error**, kept over sysexits' 64. 1 is a **failure** the **user** can act on that no other code names, and 70 is a **program** **defect**. 128 plus the signal's number ends a **run** that a signal ends, such as 130 for an interrupt and 141 for a closed pipe, which ends the **run** with no stack trace. Each code keeps the meaning it was released with, never reused for another outcome.

## Why

Shells and scripts read these codes alike across programs, so a usage error ended with 64, a bug ended with 1 or an interrupt ended with 1 is read wrong by every caller that knows them — POSIX shell utilities and sysexits.

## Examples

```ts title="Avoid"
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 64,
  Interrupted = 1, // shells and scripts read 2 and 130
}
```

```ts title="Prefer"
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  Defect = 70,
  Interrupted = 130,
  ClosedPipe = 141,
  Terminated = 143,
}
```

```ts title="Prefer"
export enum ExitCode {
  Success = 0,
  Failure = 1,
  Usage = 2,
  /** @deprecated No longer returned; kept so the code is never reused. */
  StoreLocked = 3,
  ChangesFound = 4,
}
```
