---
level: should
fact-type: code-performs-effect
about: {role: effect, concept: exit}
with: []
tightens: null
---

Every **program** ends its **run** by an **exit** with **exit code** 0 when given `--version`.

## Why

Without it a bug report cannot name the release that ran, and a script cannot check which one it runs.

## Examples

```ts title="Avoid"
program
  .name("shop")
  .option("-v, --verbose", "print every request"); // no --version
```

```ts title="Prefer"
program
  .name("shop")
  .version(packageVersion)
  .option("-v, --verbose", "print every request");
```
