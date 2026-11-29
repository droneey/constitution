---
level: should
fact-type: case-exercises-value
about: {role: case, concept: case}
with: []
tightens: edge-cases-chosen-by-risk
---

Every **message consumer** to which order matters has a **case** that delivers two **messages** of one **ordering key** out of order.

## Why

Reordering is rare on a developer's machine and certain under competing message consumers, so only a case shows what the message consumer does with an older state that arrives last.

## Examples

```text title="Avoid"
on-stock-changed.test
  should set the stock level of a product
  should set the level once when a change is delivered twice
```

```text title="Prefer"
on-stock-changed.test
  should set the stock level of a product
  should set the level once when a change is delivered twice
  should keep the newer level when the older change arrives last
```
