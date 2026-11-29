---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: commit-header}
with: []
tightens: null
---

Every **version-control commit**'s **header** is a conventional commit, `type: Subject`, with one of the four **commit types**. It follows Conventional Commits 1.0.0, takes no scope, and its **subject** opens with a capital letter. The **commit type** may carry `!` right before the colon, as in `feat!:`.

## Why

A header in free form cannot be read by the release automation, and each type beyond the four is one more a committer can choose wrong; and a subject's case, which Conventional Commits leaves open, is written both ways where the book does not fix it, so the release notes read unevenly and a check of the header cannot tell a slip from a choice — Conventional Commits.

## Examples

```text title="Avoid"
Refund rounding fix
feat(refunds): Add partial refunds
docs: Describe the refund flow
fix: round invoice totals to the cent
```

```text title="Prefer"
fix: Round refund totals to the cent
feat: Add partial refunds
chore: Describe the refund flow
```
