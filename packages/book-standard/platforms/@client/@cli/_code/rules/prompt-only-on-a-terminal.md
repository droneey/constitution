---
level: must
fact-type: code-performs-effect
about: {role: effect, concept: cli-prompt}
with: []
tightens: null
---

Every **prompt** is shown only while **standard input** is an **interactive stream**.

## Why

A prompt in automation or in a pipe waits for an answer nobody can give.

## Examples

```ts title="Avoid"
const canPrompt = values["no-input"] !== true; // a pipe is no terminal

if (values.store === undefined && !canPrompt) {
  throw new MissingAnswerError("--store");
}

const storeName = values.store ?? (await prompt.ask("Store name: "));
```

```ts title="Prefer"
const canPrompt = stdin.isTTY === true && values["no-input"] !== true;

if (values.store === undefined && !canPrompt) {
  throw new MissingAnswerError("--store");
}

const storeName = values.store ?? (await prompt.ask("Store name: "));
```
