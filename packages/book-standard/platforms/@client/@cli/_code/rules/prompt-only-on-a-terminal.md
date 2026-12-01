---
level: must
fact-type: code-performs-effect
about:
  role: effect
  concept: cli-prompt
with: []
tightens: null
---

Every **prompt** is shown only while **standard input** is an **interactive stream**, and is turned off by `--no-input`, even on a terminal. Every answer a **run** needs and cannot ask for fails the **run** as a usage **error**, never guessed. Every unknown **subcommand** or **flag** is a usage **error**, never guessed, and no **subcommand** answers to a prefix of its **name**. Exempt: from the last sentence, one given beside `-h` or `--help` that neither follows `--` nor is a **flag**'s **value**, and an alias the **program** declares.

## Why

A prompt nobody can answer hangs automation, and an answer or a subcommand guessed in place of what was typed acts on a choice nobody made, possibly the destructive one — clig.dev.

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
