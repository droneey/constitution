---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

No **agent** merges a **change request**.

## Why

Merging ships the change, so an agent that merges ships under its person's name what that person never decided to ship.

## Examples

```text title="Avoid"
agent: checks pass and the review is approved,
       so I merged change request #128.
```

```text title="Prefer"
agent: checks pass and the review is approved.
       Change request #128 is ready for you to merge.
```
