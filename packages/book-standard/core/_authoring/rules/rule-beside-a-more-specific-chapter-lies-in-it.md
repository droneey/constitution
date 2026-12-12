---
level: must
fact-type: rule-lies-in-artefact
about:
  role: rule
  concept: rule
with: []
tightens: null
---

Every **rule** that holds only beside a **chapter** outside its own **chapter**'s **reach** names it
in its `with` or lies in it.
Such a **chapter** may be a general **chapter** it is about
or the **chapter** of a **rule** it tightens,
and the **rule** lies in the **more specific chapter** of its **chapters**.

## Why

A rule filed with core or a general chapter binds every project that holds it,
though it holds only where the specific chapter joins it,
and a rule that lacks in its `with` the chapter whose rule it tightens applies where
that chapter is absent and tightens nothing there.

## Examples

```text title="Avoid"
languages/@typescript/_code/rules/type-only-import-written-by-biome.md
  with:
  - biome
implementations/@js-runtime/@bun/_code/rules/coverage-gate-set-for-the-specs.md
  with: []   holds only beside bun-test
```

```text title="Prefer"
implementations/@biome/_code/rules/type-only-import-written-by-biome.md
  with:
  - typescript
implementations/@js-runtime/@bun/@bun-test/_code/rules/coverage-gate-set-for-the-specs.md
  with: []
```

```text title="Avoid"
implementations/@js-runtime/@bun/@bun-test/_code/rules/compound-spec-renders-its-root.md
  with:
  - lingui
  tightens: component-api-follows-the-headless-patterns       a react rule
```

```text title="Prefer"
implementations/@js-runtime/@bun/@bun-test/_code/rules/compound-spec-renders-its-root.md
  with:
  - react
  tightens: component-api-follows-the-headless-patterns
```
