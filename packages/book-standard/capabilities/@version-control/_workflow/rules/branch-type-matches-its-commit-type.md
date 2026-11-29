---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: version-control-branch}
with: []
tightens: null
---

Every **version-control branch** takes the **branch type** of its **change**'s **commit type**. That is ${parameter.fix-branch-type}/ for `fix:`, or ${parameter.hotfix-branch-type}/ for a fix that ships at once, and ${parameter.feature-branch-type}/ for every other **commit type**. Exempt: the **main line**, and a **version-control branch** of an **update bot**.

## Why

A version-control branch named under another change's type tells its reviewer, and everyone who reads the open branches, the wrong kind of change while its change request is open, so a fix waits behind the features as one of them and a fix that must ship at once is not taken first.

## Examples

```text title="Avoid"
branch:  feature/131-invoice-rounding
commit:  fix: Round invoice totals to the cent
```

```text title="Prefer"
branch:  fix/131-invoice-rounding
commit:  fix: Round invoice totals to the cent
```
