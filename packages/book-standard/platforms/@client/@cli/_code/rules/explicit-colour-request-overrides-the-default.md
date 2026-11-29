---
level: must
fact-type: occurrence-has-quality
about: {role: quality, concept: colour}
with: []
tightens: null
---

Where no request that outranks it turns **colour** off, every explicit request for **colour** turns **colour** on, whatever the stream. The requests for **colour** and against it rank `--no-color` first, then `--color`, then a non-empty `NO_COLOR`, then a non-empty `FORCE_COLOR`, which asks against **colour** where it is `0` or `false` and for it otherwise.

## Why

A log that renders colour gets none unless it can ask for it, a variable set for every program that outranked a flag given for one run could not be overridden for that run, and a `FORCE_COLOR` of `0` or `false` is set to turn colour off, as the most widely used readers of the variable take it, so a program that read it as a request for colour would do the opposite of what its user asked — the NO_COLOR and FORCE_COLOR conventions.

## Examples

```ts title="Avoid"
const checkIsSet = (value: string | undefined): value is string => value !== undefined && value !== "";

export const checkIsColorEnabled = (stream: Stream, flags: ColorFlags, env: Environment): boolean => {
  if (flags.noColor) {
    return false;
  }
  if (stream.isTTY !== true || env.TERM === "dumb") {
    return false; // --color and FORCE_COLOR never reach a log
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
  return true;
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
