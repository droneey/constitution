---
level: should
fact-type: code-performs-effect
about: {role: code, concept: program}
with: []
tightens: null
---

Every **program** prints its version on **standard output** when given `--version`.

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
