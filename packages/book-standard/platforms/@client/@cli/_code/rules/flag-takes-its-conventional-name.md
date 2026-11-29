---
level: should
fact-type: artefact-has-name
about: {role: name, concept: name}
with: []
tightens: null
---

Every **flag** whose purpose has a conventional **name** takes it. Such **names** include `-q`/`--quiet`, `--verbose`, `-n`/`--dry-run`, `-f`/`--force`, `-o`/`--output`, `--json`, `--no-input` and `--no-color`.

## Why

People and agents guess a flag by its convention, and a flag named otherwise is not found or is mistaken for another.

## Examples

```ts title="Avoid"
const options = {
  silent: { type: "boolean", short: "s" },
  simulate: { type: "boolean" },
  "out-file": { type: "string" },
} satisfies ParseArgsOptionsConfig;
```

```ts title="Prefer"
const options = {
  quiet: { type: "boolean", short: "q" },
  "dry-run": { type: "boolean", short: "n" },
  output: { type: "string", short: "o" },
} satisfies ParseArgsOptionsConfig;
```
