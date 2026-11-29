---
level: must
fact-type: artefact-copies-artefact
about: {role: copy, concept: instruction-file}
with: []
tightens: null
---

No **instruction file** for **agents** restates a **rule**.

## Why

A restated rule drifts from its source, and the agent then follows two versions of it — a single source of truth.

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
