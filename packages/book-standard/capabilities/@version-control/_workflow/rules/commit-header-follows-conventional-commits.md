---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: commit-header
with: []
tightens: null
---

Every **change** follows Conventional Commits and squash merging, each **change request** reaching the **main line** as its **joined commit** alone. That commit is a conventional commit, `type: Subject`. Its **header** takes one of the four **commit types** and no scope, its **subject** opens with a capital letter, and its **commit type** carries `!` on every **change** a consumer has to adapt to. The **commit body** is left empty, while the **change request**'s **description** holds the **reason** and, for a **change** a consumer has to adapt to, the upgrade path. Every **version-control branch** is named `<type><name>`, or `<type><issue>-<name>` wherever the project tracks its work in **tracked issues**, its type one of ${parameter.feature-branch-type}/, ${parameter.fix-branch-type}/ and ${parameter.hotfix-branch-type}/. The **commit hooks** check every **version-control commit** made in a **clone** (its branch name, **commit message** and **staged files**), no such commit bypasses them, and no **package manager**'s install script installs them. The **joined commit**'s message is checked before the merge and stays unchanged since. The notes of the release that ships the change give each breaking change with that path. Exempt: from the branch name, the **main line** and an **update bot**'s branch; from the bypass, the **release automation**'s **release commit** and an **update bot**'s commit.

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
