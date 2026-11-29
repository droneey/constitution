---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: message-type}
with: []
tightens: null
---

Every **message type** another **program** reads changes in place only by addition. An addition is a new optional field; a removal, a rename or a change of meaning is a new version of the **message type**, published beside the old one until no **message consumer** reads it or the date announced for its end has passed.

## Why

A queue and a log keep messages written before the change, and message consumers deployed before it read them and the new ones alike, so a type changed in place breaks every message consumer that still reads its old form — the expand–contract pattern.

## Examples

```text title="Avoid"
com.shop.orders.order-paid.v1
-  amount: string
+  total: Money
```

```text title="Prefer"
com.shop.orders.order-paid.v1   amount: string    published until 2027-03-01
com.shop.orders.order-paid.v2   total: Money      published beside it
```
