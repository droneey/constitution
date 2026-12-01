---
level: should
fact-type: participant-checks-artefact
about:
  role: checker
  concept: agent
with: []
tightens: null
---

Every **delegating agent** names to its **sub-agent** the **rules** and **files** that govern the **task**. It checks what the **sub-agent** returns before it relies on it.

## Why

A sub-agent sees only what it is given, so one briefed without the rules breaks them, and findings relied on unchecked carry its mistakes into the work as facts — the brief-and-verify pattern of delegation.

## Examples

```text title="Avoid"
To the person:
  Fixed, says the sub-agent.
```

```text title="Prefer"
To the person:
  Fixed; I reran the specs, and
  they pass.
```
