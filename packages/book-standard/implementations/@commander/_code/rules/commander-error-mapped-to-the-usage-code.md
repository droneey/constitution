---
level: must
fact-type: set-has-member
about: {role: set, concept: map-of-exit-codes}
with: []
tightens: exit-code-map-keeps-the-conventional-codes
---

Every `CommanderError` ends the **run** by the **map of exit codes**. One whose `exitCode` is 0, **help** or the version asked for, ends it with 0, and every other, such as an unknown **subcommand** or option, a missing or bad argument, or **help** shown because no **subcommand** was given, with the usage code 2.

## Why

Commander gives its usage failures the code 1, which the map gives a failure the user can act on, so a script reads a typing error as a failed run.

## Examples

```ts title="Avoid"
const getExitCode = (failure: unknown): ExitCode =>
  failure instanceof CommanderError ? failure.exitCode : getFailureExitCode(failure);
```

```ts title="Prefer"
const getExitCode = (failure: unknown): ExitCode => {
  if (failure instanceof CommanderError) {
    return failure.exitCode === 0 ? ExitCode.Success : ExitCode.Usage;
  }

  return getFailureExitCode(failure);
};
```
