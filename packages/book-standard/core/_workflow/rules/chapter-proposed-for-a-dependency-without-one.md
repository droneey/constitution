---
level: should
fact-type: participant-tells-participant
about:
  role: knowledge
  concept: chapter
with: []
tightens: null
---

Every **dependency** with no **chapter** of its own has one proposed, as an amendment or as the project's own.

## Why

A dependency with no chapter is held only by general rules that know nothing of its traps, so each change that uses it meets them afresh, while a chapter states them once and serves them to every change that touches it.

## Examples

```text title="Avoid"
Agent:  Added the queue. It has no
        chapter; the general rules
        held.
```

```text title="Prefer"
Agent:  Added the queue. It has no
        chapter; proposed one for the
        project's own rules: its retry
        limit, its job timeout and its
        dead-letter queue.
```
