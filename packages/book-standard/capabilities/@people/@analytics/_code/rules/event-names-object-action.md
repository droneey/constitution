---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: name}
with: []
tightens: event-name-in-past-tense
---

Every **analytics event**'s **name** is built from its object and the action done to it.

## Why

Names built each their own way make the vocabulary unpredictable, so one action is tracked under two names and a report reads only one of them.

## Examples

```pseudo title="Avoid"
# tracking-plan
event clicked_buy { cart_id: Identifier }
event new_order { order_id: Identifier }
event refund { order_id: Identifier }
```

```pseudo title="Prefer"
# tracking-plan
event checkout_started { cart_id: Identifier }
event order_placed { order_id: Identifier }
event refund_requested { order_id: Identifier }
```
