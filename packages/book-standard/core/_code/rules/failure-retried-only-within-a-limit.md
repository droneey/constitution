---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: failure}
with: []
tightens: null
---

Every **failure** is retried only within a limit.

## Why

A retry with no limit never hands its failure back to the caller, and keeps the other side under the load that made it fail.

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
