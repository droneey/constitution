---
level: should
fact-type: code-performs-effect
about:
  role: effect
  concept: cli-prompt
with: []
tightens: null
---

Every **prompt** is turned off by `--no-input`, even on a terminal.

## Why

A script run from a terminal otherwise stops at a prompt and waits for an answer nobody gives, where it should fail.

## Examples

```ts title="Avoid"
const canPrompt = stdin.isTTY === true; // --no-input still prompts on a terminal

if (values.store === undefined && !canPrompt) {
  throw new MissingAnswerError("--store");
}
```

```ts title="Prefer"
const canPrompt = stdin.isTTY === true && values["no-input"] !== true;

if (values.store === undefined && !canPrompt) {
  throw new MissingAnswerError("--store");
}
```
