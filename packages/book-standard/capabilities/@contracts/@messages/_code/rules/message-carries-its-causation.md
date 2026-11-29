---
level: should
fact-type: value-holds-value
about: {role: whole, concept: message}
with: []
tightens: null
---

Every **message** carries the causation **identifier** of the **message** or **request** that caused it.

## Why

A late effect whose message names no cause cannot be traced to the step that set it off once the traces of its chain are sampled away.

## Examples

```text title="Avoid"
id:             msg_01J9Z4
type:           com.shop.shipping.dispatch-order.v1
correlationid:  chk_5521
```

```text title="Prefer"
id:             msg_01J9Z4
type:           com.shop.shipping.dispatch-order.v1
correlationid:  chk_5521
causationid:    msg_01J9Z3
```
