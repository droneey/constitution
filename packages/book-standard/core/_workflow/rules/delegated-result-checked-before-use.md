---
level: should
fact-type: participant-checks-artefact
about: {role: checker, concept: agent}
with: []
tightens: null
---

Every **agent** checks what an **agent** returns from delegated work, a **sub-agent**'s result included, before it relies on it.

## Why

Findings relied on unchecked carry the sub-agent's mistakes into the work as facts.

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
