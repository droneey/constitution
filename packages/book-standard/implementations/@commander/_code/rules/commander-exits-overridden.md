---
level: must
fact-type: code-performs-effect
about: {role: code, concept: program}
with: []
tightens: null
---

Every **program** calls `exitOverride()`, so commander throws a `CommanderError` wherever it would end the **process**.

## Why

Commander otherwise ends its usage failures with `process.exit(1)` itself, a second writer of the exit code beside the program's handler.

## Examples

```ts title="Avoid"
// src/root/program.ts
export const createProgram = ({ terminal }: ShopDependencies): Command =>
  new Command('shop').configureOutput(terminal.writers);
```

```ts title="Prefer"
// src/root/program.ts
export const createProgram = ({ terminal }: ShopDependencies): Command =>
  new Command('shop').configureOutput(terminal.writers).exitOverride();
```
