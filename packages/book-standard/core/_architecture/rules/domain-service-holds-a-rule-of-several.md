---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** no one **aggregate**, **entity** or **value object** owns, above all a **decision** or a computation over several **aggregates**, is a **domain service**, which the **domain layer** declares.

## Why

A rule of several aggregates written in a use case is copied by every use case that needs it, and one written into one of the aggregates makes it know the others — the domain service pattern.

## Examples

```pseudo title="Avoid"
# sales/domain/cart/entities/cart.aggregate
type Cart = { id: CartId, lines: CartLine[] }

function computeDiscountedTotal(cart, promotion)
  let total = computeCartTotal(cart)

  if total < promotion.minimumTotal then
    return total

  return total.subtract(promotion.discount)
```

```pseudo title="Prefer"
# sales/domain/cart/entities/cart.aggregate
type Cart = { id: CartId, lines: CartLine[] }

# sales/domain/pricing/services/discounted-total.service
function computeDiscountedTotal(cart, promotion)
  let total = computeCartTotal(cart)

  if total < promotion.minimumTotal then
    return total

  return total.subtract(promotion.discount)
```
