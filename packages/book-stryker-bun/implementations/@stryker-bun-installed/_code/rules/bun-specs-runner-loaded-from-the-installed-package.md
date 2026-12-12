---
level: must
fact-type: book-standard/test-code-proves-artefact
about:
  role: proved
  concept: book-standard/mutant
with: []
tightens: null
---

Every **mutant** of a unit that installs `@droneey/stryker-bun` runs under the Stryker plugins of
the installed package, loaded by `node_modules/@droneey/stryker-bun`.

## Why

The package is a workspace dependency, linked into each consumer's `node_modules`.
`packages/stryker-bun` itself does not declare this chapter:
it loads its plugins from its own `src`.

## Examples

```json title="Prefer"
{
  "plugins": [
    "./node_modules/@droneey/stryker-bun/src/integrations/stryker/main.ts"
  ]
}
```

```json title="Avoid"
{
  "plugins": [
    "../stryker-bun/src/integrations/stryker/main.ts"
  ]
}
```
