---
level: should
fact-type: function-fails-with-failure
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** is carried as the kind it is, an **expected failure** or a **defect**.

## Why

A caller handles only what it foresees,
so a defect carried as an expected failure hands it a case it cannot act on,
and an expected failure carried as a defect ends work a caller could have saved.

## Examples

```mermaid title="Diagram"
flowchart TD
  failure[Failure] -->|caller can act| expected[Expected]
  failure -->|no caller fixes| defect[Defect]
  expected --> foreseen[Not found, conflict]
  expected --> transient[Timeout, rate limit]
  defect --> bug[Bug]
  defect --> environment[Broken environment]
```
