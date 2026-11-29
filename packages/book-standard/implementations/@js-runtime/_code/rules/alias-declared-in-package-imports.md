---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: configuration}
with: []
tightens: null
---

Every import alias is declared once, in `imports` of `package.json`. A **tool** that cannot read `imports` mirrors it word for word, and no **configuration** declares an alias of its own.

## Why

An alias declared in a tool's own configuration drifts unseen from the one the runtime and the compiler read in `imports`, so one tool resolves an import another refuses; a mirror is checked against its source on sight, and a runtime that reads a `#/` alias only through `paths` takes it from the mirror — a single source of truth.

## Examples

```jsonc title="Avoid"
// tsconfig.json
{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}
```

```json title="Prefer"
{
  "name": "@shop/api",
  "type": "module",
  "imports": { "#/*": "./src/*" }
}
```
