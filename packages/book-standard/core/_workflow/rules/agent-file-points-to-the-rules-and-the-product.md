---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: instruction-file
with: []
tightens: null
---

Every **instruction file** for **agents** points to where the **rules** and the **product**'s **facts** are: the Constitution and `PROJECT.md`. It restates a **rule** only where a **preset** writes it.

## Why

An agent finds the rules and the product's facts only where its instruction file points, and a rule restated there by hand drifts from its source until the agent follows two versions of it — a single source of truth. A line a preset writes is written from its rule and checked against it, so it cannot drift.

## Examples

```md title="Avoid"
<!-- AGENTS.md -->
Name files in kebab-case.
The domain never logs.
Write the tests first.
```

```md title="Prefer"
<!-- AGENTS.md -->
The rules: the constitution, as
constitution.yaml names it.
The product: PROJECT.md.
```
