---
level: must
fact-type: occurrence-has-quality
about: {role: quality, concept: colour}
with: []
tightens: null
---

Every stream is styled by default only while it is an **interactive stream**. Even there styling, such as **colour**, animation and cursor movement, stays off where `TERM` is `dumb`, where `NO_COLOR` is set and not empty, where `FORCE_COLOR` is `0` or `false`, or where `--no-color` was given. Exempt: **colour** that an explicit request for **colour** turns on where no request that outranks it turns **colour** off, the requests for **colour** and against it ranking `--no-color` first, then `--color`, then a non-empty `NO_COLOR`, then a non-empty `FORCE_COLOR`, which asks against **colour** where it is `0` or `false` and for it otherwise.

## Why

Escape codes in a pipe, a file or a log are noise to whoever reads it, and `NO_COLOR` is the one variable a person sets for every program — the NO_COLOR convention.

## Examples

```ts title="Avoid"
const checkIsSet = (value: string | undefined): value is string => value !== undefined && value !== "";

export const checkIsColorEnabled = (stream: Stream, flags: ColorFlags, env: Environment): boolean => {
  if (flags.noColor) {
    return false;
  }
  if (flags.color) {
    return true;
  }
  if (checkIsSet(env.NO_COLOR)) {
    return false;
  }
  if (checkIsSet(env.FORCE_COLOR)) {
    return env.FORCE_COLOR !== "0" && env.FORCE_COLOR !== "false";
  }
  return true; // escape codes in every pipe and log
};
```

```ts title="Prefer"
const checkIsSet = (value: string | undefined): value is string => value !== undefined && value !== "";

export const checkIsColorEnabled = (stream: Stream, flags: ColorFlags, env: Environment): boolean => {
  if (flags.noColor) {
    return false;
  }
  if (flags.color) {
    return true;
  }
  if (checkIsSet(env.NO_COLOR)) {
    return false;
  }
  if (checkIsSet(env.FORCE_COLOR)) {
    return env.FORCE_COLOR !== "0" && env.FORCE_COLOR !== "false";
  }
  return stream.isTTY === true && env.TERM !== "dumb";
};
```
