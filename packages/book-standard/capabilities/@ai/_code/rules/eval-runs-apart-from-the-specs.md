---
level: must
fact-type: eval-measures-model-task
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval** that calls a real **language model** runs from a command line of its own, apart from the **specs**.

## Why

A real language model is slow, paid for and answers differently on each run, so a spec that calls it fails by chance and costs money on every change.

## Examples

```text title="Avoid"
$ test
tests/triage-ticket.test    23 passed
evals/triage-ticket         calls writer-2025-06-01
                            412 cases, 0.86 ± 0.02
```

```text title="Prefer"
$ test
tests/triage-ticket.test    23 passed

$ eval triage-ticket
evals/triage-ticket         calls writer-2025-06-01
                            412 cases, 0.86 ± 0.02
```
