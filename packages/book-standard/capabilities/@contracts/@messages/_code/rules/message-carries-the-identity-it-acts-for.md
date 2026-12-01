---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: message
with:
- accounts
tightens: null
---

Every **message** carries the identity it triggers **work** for: the **person**, such as one with an **account**, or the tenant on whose behalf its **message consumer** acts.

## Why

A message consumer handed no identity has only its own service identity to act with, which can reach every tenant, so the rights of the person who caused the work are lost on the way.

## Examples

```text title="Avoid"
com.shop.billing.issue-refund.v1
{
  "orderId": "ord-7",
  "amount": "12.00"
}
```

```text title="Prefer"
com.shop.billing.issue-refund.v1
{
  "orderId": "ord-7",
  "amount": "12.00",
  "actor": { "userId": "usr-31", "tenantId": "ten-4" }
}
```
