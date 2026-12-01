---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: instruction-file
with: []
tightens: null
---

Every **instruction file** for **agents** points to where the **rules** and the **product**'s **facts** are: the Constitution and `PROJECT.md`. It restates no **rule**.

## Why

An agent finds the rules and the product's facts only where its instruction file points, and a rule restated there drifts from its source until the agent follows two versions of it — a single source of truth.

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
