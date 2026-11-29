---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: business-rule}
with: []
tightens: null
---

Every **rule of the business** that **programs** in several **languages** need and that two **programs** owning their data apart both need stays in the one of them whose data it decides, and the other **asks** it.

## Why

A rule of the business two programs owning their data apart both need has no shared package to live in without tying their releases together, so it keeps one home beside the data it decides — a single source of truth. This demand was the exemption of business-shared-across-languages-lives-in-one-unit, whose scope (programs in several languages) it keeps.

## Examples

```pseudo title="Avoid"
# packages/billing/shared/discount.schema   # read by orders-service (TypeScript) and invoices-service (Python)
discount: { thresholdCents: 10000, percent: 5 }
```

```pseudo title="Prefer"
# apps/orders/typescript/src/orders/domain/order/services/discount.service
function computeDiscountCents(totalCents) = ...

# apps/invoices/python/src/invoices/infrastructure/orders/discount.adapter
function compute_discount_cents(total_cents, context)
  return orders_client.get("/discounts", { total_cents }, { signal: context.signal }).discount_cents
```
