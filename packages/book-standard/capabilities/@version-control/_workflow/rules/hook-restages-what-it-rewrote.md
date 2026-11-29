---
level: must
fact-type: change-includes-artefact
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **file** a **commit hook** rewrites is staged again before the **version-control commit** is made.

## Why

A rewrite left unstaged never reaches the version-control commit, which records the files as they were before the hook, unformatted, and leaves the rewrite behind as a stray change.

## Examples

```text title="Avoid"
hook: format the staged files
  rewrote invoices/totals
commit recorded invoices/totals unformatted
working copy:  M invoices/totals
```

```text title="Prefer"
hook: format the staged files
  rewrote invoices/totals
  staged invoices/totals again
commit recorded invoices/totals formatted
working copy:  clean
```
