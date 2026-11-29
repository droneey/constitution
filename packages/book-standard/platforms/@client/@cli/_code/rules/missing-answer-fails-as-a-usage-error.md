---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: error}
with: []
tightens: null
---

Where a **run**'s **standard input** is no **interactive stream**, or the **run** was given `--no-input`, every answer it needs and lacks fails the **run** as a usage **error**, never guessed.

## Why

A run that cannot ask and goes on without the answer guesses it, and acts on a choice nobody made.

## Examples

```ts title="Avoid"
const canPrompt = stdin.isTTY === true && values["no-input"] !== true;

const storeName = values.store ?? (canPrompt ? await prompt.ask("Store name: ") : "main"); // guessed
```

```ts title="Prefer"
const canPrompt = stdin.isTTY === true && values["no-input"] !== true;

if (values.store === undefined && !canPrompt) {
  throw new MissingAnswerError("--store");
}

const storeName = values.store ?? (await prompt.ask("Store name: "));
```
