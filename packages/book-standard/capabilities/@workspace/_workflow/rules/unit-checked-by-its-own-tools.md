---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: configuration
with: []
tightens: null
---

Each **package** is checked by the **tools** of its own **chapters**, run with that **package**'s **configuration**. No **package**'s checks reach another **package**'s **files**, and the root's `constitution.yaml` lists only the **chapters** that the root's own **files** and the **checks across packages** need, no **chapter** that only a **package** below it needs. Exempt: the root **package**, for its **checks across packages** of what lies between the **packages**, such as their **imports** and their **dependencies**' versions.

## Why

A tool's configuration applied from the root either misses a package's paths, as one that names `src/` does, and passes in silence, or applies one package's configuration to the others and changes their rules. A check that reaches into another package, or a chapter the root lists only for its packages, does the same: it holds that package's files to settings written for another's tree, and fails or passes them by rules their own package never chose.

## Examples

```text title="Avoid"
./lint.json            includes: src/**
$ lint                 from the root, over every package
apps/shop-api/src      checked by the root's settings
packages/money/lib     missed
```

```text title="Avoid"
apps/shop-api/lint.json
  includes: src/**, ../../packages/money/src/**
```

```yaml title="Avoid"
# constitution.yaml
books:
- book-standard:code
- book-standard:architecture
- book-standard:workflow
chapters: # all but the first three: only apps/shop-web needs them
- workspace
- version-control
- biome
- browser
- presentation
- javascript
- typescript
- js-runtime
- react
- vite
```

```text title="Prefer"
./lint.json                  includes: *.json
apps/shop-api/lint.json      includes: src/**
packages/money/lint.json     includes: lib/**

$ lint in apps/shop-api
$ lint in packages/money
```

```yaml title="Prefer"
# constitution.yaml
books:
- book-standard:code
- book-standard:architecture
- book-standard:workflow
chapters:
- workspace
- version-control
- biome
---
# apps/shop-web/constitution.yaml
books:
- book-standard:code
- book-standard:architecture
- book-standard:workflow
chapters:
- browser
- presentation
- javascript
- typescript
- js-runtime
- biome
- react
- vite
```
