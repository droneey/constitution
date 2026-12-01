---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: message-broker
with:
- people
tightens: null
---

Every **message broker** keeps the **personal data** its **messages** carry no longer than its retention, its **dead letters** and its replays included. Those **dead letters** include the **program**'s own **events** it holds for its **operator**.

## Why

A message broker's log, a dead letter and a replay are copies of the data, and a copy kept past its retention, a dead letter of the program's own event its operator never reached among them, is data the person was told was gone.

## Examples

```text title="Avoid"
orders.order-paid        retention: forever
orders.dead-letters      retention: forever
replay archive           retention: forever
```

```text title="Prefer"
orders.order-paid        retention: 7 days
orders.dead-letters      retention: 30 days
replay archive           retention: 30 days
```
