---
level: should
fact-type: activity-gives-knowledge
about: {role: activity, concept: hand-back}
with: []
tightens: null
---

When its **change** was seen working, every **hand-back** says how it was run.

## Why

A claim that a change works, with no word of how it was run, cannot be checked or repeated by whoever receives it.

## Examples

```text title="Avoid"
Done: refunds for paid orders.
The check passes, and I saw it working.
```

```text title="Prefer"
Done: refunds for paid orders.
The check passes.

Seen working: ran the built API, called
POST /orders/42/refund, got 200, and
GET /orders/42 showed it as Refunded.
```
