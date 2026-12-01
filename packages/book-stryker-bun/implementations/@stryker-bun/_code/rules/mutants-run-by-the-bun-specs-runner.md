---
level: must
fact-type: book-standard/test-code-proves-artefact
about:
  role: proved
  concept: book-standard/mutant
with: []
tightens: null
---

Every **mutant** of a unit runs through the bun-specs runner of `packages/stryker-bun`.

## Why

The runner runs only the specs that import a mutant's file, so a unit's mutation run takes minutes and not the hour Stryker's `command` runner takes over the whole suite. knip names the package of a test runner after `testRunner`, and this runner comes from `packages/stryker-bun`, not from a package of that name, so knip is told to ignore it.

## Examples

```json title="Prefer"
{
  "testRunner": "bun-specs"
}
```

```json title="Avoid"
{
  "testRunner": "command"
}
```
