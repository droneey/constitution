---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: failure}
with: []
tightens: null
---

Every **failure** is retried only by a **safe retry**.

## Why

A retry of an operation that is not idempotent repeats its effect.

## Examples

```mermaid title="Diagram"
flowchart TD
  failure[Failure] --> transient{Transient?}
  transient -->|no| caller[Caller gets failure]
  transient -->|yes| safe{Idempotent or keyed?}
  safe -->|no| caller
  safe -->|yes| retry[Retry within limit]
  retry -->|spent| caller
  retry -->|succeeds| done[Result]
```
