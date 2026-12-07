---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: commit-header
with: []
tightens: null
---

Every **change request** reaches the **main line** as its **joined commit** alone, a conventional commit `type: Subject` whose **commit message** is checked before the merge. Its **header** takes one of the four **commit types** and no scope, its **subject** opens with a capital letter, and its **commit type** carries `!` on every **change** a consumer has to adapt to, whose upgrade path the **change request**'s **description** gives. The **commit hooks** check every **version-control commit** made in a **clone**, its **commit message** and **staged files**, and no such commit bypasses them. Exempt: from the bypass, the **release automation**'s **release commit** and an **update bot**'s commit.

## Why

The release automation reads the main line commit by commit, so a header in free form, an unmarked break or an unchecked joined message releases the wrong version, and a check left to a later step lets the slip into the repository history — Conventional Commits 1.0.0.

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
