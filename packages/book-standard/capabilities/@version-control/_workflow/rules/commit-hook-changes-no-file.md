---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: commit-hook
with: []
tightens: null
---

Every **commit hook** changes no **file**.
It fails its **version-control commit** on a **finding** and never rewrites,
formats or stages a **file**, so the **version-control commit** records the **staged files**
as they were staged.

## Why

A hook that rewrites and restages files records what nobody staged or reviewed:
a partly staged file goes in whole, a tool's rewrite lands unseen in the repository history,
and the person or agent that commits learns of it only afterwards.

## Examples

```text title="Avoid"
pre-commit
  format the staged files in place
  stage them again
```

```text title="Prefer"
pre-commit
  check the staged files' format
  fail the commit on a finding
```
