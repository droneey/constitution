---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: program}
with: []
tightens: null
---

When told to stop, by a termination signal or by its **host**, every **program** exits within a bound. Exempt: a **program** a second **request** to stop ended at once, its **work** in flight neither done nor cancelled.

## Why

A program killed mid-work leaves half-written data and calls without an answer, and a stop with no bound hangs every deployment — the twelve-factor app.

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
