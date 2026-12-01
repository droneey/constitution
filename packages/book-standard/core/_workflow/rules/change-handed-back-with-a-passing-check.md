---
level: must
fact-type: activity-precedes-activity
about:
  role: later
  concept: change
with: []
tightens: null
---

Every **change** is reported done only once the **check** passes with no error and no warning.

## Why

A change handed back red, or with warnings, passes its failure to the next person, who did not cause it — the definition of done.

## Examples

```text title="Avoid"
$ check
lint   1 warning: unused import
tests  212 passed
Agent: Done, one warning left.
```

```text title="Prefer"
$ check
lint   no error, no warning
tests  212 passed
Agent: Done; the check passes.
```
