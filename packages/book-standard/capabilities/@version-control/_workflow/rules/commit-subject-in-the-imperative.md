---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: commit-subject}
with: []
tightens: null
---

Every **version-control commit**'s **subject** is in the imperative, as an order to the **code**.

## Why

Subjects in mixed moods read as a log of what happened instead of what each version-control commit does, and the release notes made from them read in mixed voices.

## Examples

```text title="Avoid"
fix: Rounded invoice totals to the cent
feat: Adds partial refunds
```

```text title="Prefer"
fix: Round invoice totals to the cent
feat: Add partial refunds
```
