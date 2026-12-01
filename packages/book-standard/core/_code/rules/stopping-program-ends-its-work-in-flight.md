---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: program
with: []
tightens: null
---

When told to stop, every **program** drains: it finishes or cancels its **work** in flight and exits within a bound. It holds for a stop by a termination signal or by its **host**, and the bound is shorter than the time its **host** waits before it kills the **program**. While something still routes **work** to it, it keeps taking that **work**, and it takes none once nothing does. Exempt: a **program** a second **request** to stop ended at once, its **work** in flight neither done nor cancelled.

## Why

A program killed mid-work leaves half-written data and calls without an answer, a stop with no bound hangs every deployment, and one that refuses work while a balancer or a queue still routes it there fails every request sent in between — the twelve-factor app.

## Examples

```mermaid title="Diagram"
flowchart TD
  signal[Stop signal] --> route[Take routed work]
  route -->|no longer routed| refuse[Refuse new work]
  refuse --> finish[Finish in flight]
  finish -->|done| release[Release resources]
  finish -->|bound passed| cancel[Cancel the rest]
  cancel --> release
  release --> exit[Exit]
  second[Second signal] -.->|skips cleanup| exit
```
