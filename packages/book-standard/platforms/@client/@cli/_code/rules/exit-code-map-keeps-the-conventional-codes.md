---
level: must
fact-type: set-has-member
about: {role: set, concept: map-of-exit-codes}
with: []
tightens: null
---

Every **program**'s **map of exit codes** gives the conventional codes their conventional meanings. In it 0 is success, and every other code a **failure** or an outcome a caller branches on that the map names, such as a change a plan finds. Of those codes, 2 is a usage **error**, such as an unknown **subcommand**, a bad **flag** or a missing answer, and 128 plus the number of the signal that ended a **run** is that **run**'s code, such as 130 for an interrupt, 141 for a closed pipe and 143 for a termination **request**.

## Why

Shells and scripts read these codes alike across programs, so a program that ends a usage error with 64 or an interrupt with 1 is read wrong by every caller that knows them; 2 is the usage code of the shell's utilities, which the map keeps over sysexits' 64, and 130 is how shells report an interrupt, 128 plus the signal's number.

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
