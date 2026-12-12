---
level: should
fact-type: activity-precedes-activity
about:
  role: later
  concept: change
with: []
tightens: null
---

Every **change** an **agent** or a **person** makes begins only
once they have read every **active rule** that governs what it touches.
Those of **core** come first, then each **chapter**'s from the most general down.

## Why

A rule first read when the work is done is met as a breach to undo,
and the work built on the breach is done twice;
and a specific chapter's rule read before the general one it tightens is taken for the whole demand.

## Examples

```text title="Avoid"
Task:   Add refunds to orders.
Agent:  (writes orders/refund.ts, then
        reads the rules on money at
        hand-back)
        Rewriting: amounts were floats.
```

```text title="Prefer"
Task:   Add refunds to orders.
Agent:  Read first: core's rules on
        errors, money and specs, then
        those of the store's chapter
        and the language's.
        (writes orders/refund.ts)
```
