---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: flaky-case}
with: []
tightens: null
---

No **flaky case** is retried, and no **retry** or rerun hides it.

## Why

A retried case hides the race it found, and specs that fail at random teach everyone to rerun instead of reading.

## Examples

```text title="Avoid"
"should show the receipt"
  attempt 1  FAIL
  attempt 2  PASS  (retries: 3)
```

```text title="Prefer"
"should show the receipt"
  fails once in 40 runs: the
  receipt renders before the
  payment settles
next change: the case waits for
  the payment to settle
```
