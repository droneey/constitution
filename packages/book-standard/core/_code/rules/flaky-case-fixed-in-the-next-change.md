---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: flaky-case}
with: []
tightens: null
---

Every **flaky case** is fixed in the next **change**, or deleted with a record of the race it found.

## Why

A flaky case left as it is hides the race it found, and specs that fail at random teach everyone to rerun instead of reading.

## Examples

```text title="Avoid"
"should show the receipt"
  fails once in 40 runs
  skipped: flaky
```

```text title="Prefer"
"should show the receipt"
  fails once in 40 runs: the
  receipt renders before the
  payment settles
next change: the case waits for
  the payment to settle
```
