---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: package-checked-on-every-runtime-it-supports
---

Every **distributed package** is type-checked under the **module** resolution of each runtime it supports, never a bundler's. An **import** that only a bundler resolves, such as one without its **file**'s **extension**, then fails the **check**.

## Why

A bundler's resolution passes an import that a runtime resolving by file path refuses at the consumer's first load.

## Examples

```json title="Avoid"
// packages/money/tsconfig.json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler"
  }
}
```

```json title="Prefer"
// packages/money/tsconfig.json
{
  "compilerOptions": {
    "module": "nodenext"
  }
}
```
