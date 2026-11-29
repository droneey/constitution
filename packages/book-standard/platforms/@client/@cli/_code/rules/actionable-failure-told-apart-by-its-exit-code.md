---
level: should
fact-type: set-has-member
about: {role: set, concept: map-of-exit-codes}
with: []
tightens: null
---

Every **map of exit codes** gives 1 to a **failure** the **user** can act on that no other code of the map names.

## Why

A person or a script that gets one code for a bug and for its own mistake looks for the fault in its own input, and the bug goes unreported — sysexits.

## Examples

```ts title="Avoid"
export const getExitCode = (error: unknown): ExitCode => {
  if (error instanceof UsageError) {
    return ExitCode.Usage;
  }
  return ExitCode.Failure; // a bug reads as the user's mistake
};
```

```ts title="Prefer"
export const getExitCode = (error: unknown): ExitCode => {
  if (error instanceof UsageError) {
    return ExitCode.Usage;
  }
  if (checkIsExpectedFailure(error)) {
    return ExitCode.Failure;
  }
  return ExitCode.Defect;
};
```
