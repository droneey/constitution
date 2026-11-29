---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: critical-scenario}
with: []
tightens: null
---

Every outcome of each **critical scenario** of `PROJECT.md` has an **analytics event**: succeeded, abandoned, or blocked and why.

## Why

The measures that matter are the ones the product exists for, and one nobody tracks is a decision made without its data.

## Examples

```pseudo title="Avoid"
# tracking-plan/check-out
event order_placed { order_id: Identifier }
```

```pseudo title="Prefer"
# tracking-plan/check-out
type CheckoutStep = "address" | "shipping" | "payment"
type BlockReason = "payment_refused" | "out_of_stock" | "address_unserved"

event order_placed { order_id: Identifier }
event checkout_abandoned { cart_id: Identifier, step: CheckoutStep }
event checkout_blocked { cart_id: Identifier, reason: BlockReason }
```

## Personal data
