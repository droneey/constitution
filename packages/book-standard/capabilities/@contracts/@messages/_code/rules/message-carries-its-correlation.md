---
level: should
fact-type: value-holds-value
about: {role: whole, concept: message}
with: []
tightens: null
---

Every **message** carries the correlation **identifier** of the **work** that began its chain.

## Why

A chain of messages crosses programs, queues and days, so once its traces are sampled away a message without its correlation leaves a reply that matches no request.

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
