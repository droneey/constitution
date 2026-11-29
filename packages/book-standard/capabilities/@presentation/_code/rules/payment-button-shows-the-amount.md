---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: button}
with: []
tightens: null
---

Every **button** that pays shows the amount it pays.

## Why

A person who pays without seeing the amount on the button learns it from the receipt, and some find a total they did not agree to.

## Examples

```pseudo title="Avoid"
Button(label: "Pay now", onPress: payOrder)
```

```pseudo title="Prefer"
Button(label: "Pay " + formatMoney(order.total), onPress: payOrder)
```
