---
level: must
fact-type: activity-precedes-activity
about: {role: later, concept: joined-commit}
with: []
tightens: null
---

Every **joined commit** reaches the **main line** with a **commit message** checked before the merge, as the **commit hooks** check a **commit message**, and unchanged since.

## Why

The joined commit is made on the forge at the merge, where no commit hook runs and whoever merges can still edit its message, and its header is the one the main line keeps and the release automation reads.

## Examples

```text title="Avoid"
change request #140, title checked: feat: Add partial refunds
merge: message edited to "Partial refunds + fixes"
main:  g7  Partial refunds + fixes
```

```text title="Prefer"
change request #140, title checked: feat: Add partial refunds
merge: message taken from the checked title, not editable
main:  g7  feat: Add partial refunds (#140)
```
