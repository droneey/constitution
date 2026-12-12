---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: message
with: []
tightens: null
---

Every **message** carries the **identifiers** of its chain and of its cause.
Its correlation **identifier** is that of the **work** that began its chain.
Its causation **identifier** is that of the **message** or **request** that caused it.

## Why

A chain of messages crosses programs, queues and days,
so once its traces are sampled away a message without its correlation leaves a reply
that matches no request, and one that names no cause leaves a late effect
that cannot be traced to the step that set it off.

## Examples

```text title="Avoid"
id:             msg_01J9Z4
type:           com.shop.shipping.dispatch-order.v1
source:         /orders
```

```text title="Prefer"
id:             msg_01J9Z4
type:           com.shop.shipping.dispatch-order.v1
source:         /orders
correlationid:  chk_5521
```
