---
level: must
fact-type: participant-checks-artefact
about: {role: checked, concept: claim}
with: []
tightens: null
---

Every **claim** an **agent** makes about the **code** is first checked against the **code**, never made from memory.

## Why

A claim about code the agent did not read, or read before it changed, reaches the person as a fact, and the person decides on it.

## Examples

```text title="Avoid"
Person: Does cancelOrder refund the
        card?
Agent:  Yes, it calls the payment
        refund as it did last week.
```

```text title="Prefer"
Person: Does cancelOrder refund the
        card?
Agent:  No. orders/application/
        cancel-order.use-case only
        marks the order cancelled
        (lines 18-31); no refund
        is called.
```
