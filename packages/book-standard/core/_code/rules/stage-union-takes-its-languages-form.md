---
level: must
fact-type: value-has-type
about: {role: type, concept: type}
with: []
tightens: null
---

Every union **type** keyed by a **value**'s **stage** takes its **language**'s form for a union.

## Why

A union spelled in another form than its language's gives the type checker no union to check a branch against, so a combination no stage has, or a stage added later, is missed where it is decided.

## Examples

```pseudo title="Avoid"
abstract class Order
class DraftOrder extends Order
class PaidOrder extends Order { paidAt: Instant }
# the language has unions; nothing checks a branch over these
```

```pseudo title="Prefer"
type Order = DraftOrder | PaidOrder
type DraftOrder = { stage: "draft" }
type PaidOrder = { stage: "paid", paidAt: Instant }
```
