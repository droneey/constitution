---
level: must
fact-type: activity-precedes-activity
about: {role: later, concept: version-control-commit}
with: []
tightens: null
---

The **commit hooks** check every **version-control commit** made in a **clone**, as it is made: its **version-control branch**'s **name**, its **commit message** and its **staged files**.

## Why

A check left to a later step lets a wrong version-control branch name, commit message or file into the repository history, where only another version-control commit or a rewrite removes it, and its author learns of it once the change has left their mind.

## Examples

```text title="Avoid"
commit hooks
  format the staged files
```

```text title="Prefer"
commit hooks
  check the branch name
  check the commit message
  format and lint the staged files
  scan the staged files for secrets
```
