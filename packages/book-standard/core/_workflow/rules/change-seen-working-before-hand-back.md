---
level: should
fact-type: activity-precedes-activity
about: {role: later, concept: change}
with: []
tightens: null
---

Every **change** to what a **user** or a caller observes is seen working before it is handed back, as by the **subcommand** run, the endpoint called, the screen used or the **published entry** called.

## Why

A passing check proves only the cases written, so a change handed back unrun fails its user at the first use the cases missed.

## Examples

```text title="Avoid"
Done: refunds for paid orders.
The check passes.
```

```text title="Prefer"
Done: refunds for paid orders.
The check passes.

Seen working: POST /orders/42/refund
returned 200, and the order page
shows it as Refunded.
```
