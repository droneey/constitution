---
level: must
fact-type: participant-tells-participant
about:
  role: knowledge
  concept: active-rule
with: []
tightens: null
---

Every MUST **active rule** that a **dependency** with no **chapter** of its own cannot meet is reported.

## Why

A rule the dependency cannot meet is broken by every change that uses it, and unreported the breach looks chosen, so nobody weighs the dependency, a wrapper or an override against it.

## Examples

```text title="Avoid"
(a queue library with no chapter of
 its own retries a failed job
 forever)

Agent:  Added the queue. Done.
```

```text title="Prefer"
Agent:  Added the queue. It has no
        chapter, and it cannot meet
        one MUST: it retries a failed
        job forever, while a retry
        stops at a limit.
```
