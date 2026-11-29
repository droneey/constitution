---
level: must
fact-type: code-uses-value
about: {role: code, concept: model-tool}
with: []
tightens: null
---

Every **model tool** of an **unattended run**, where the **run** acts for no **person**, acts with a service identity scoped to the **run**'s **model task**.

## Why

A language model is steered by what it reads, so a model tool with more rights than its model task needs lends them to whoever wrote that text — least privilege.

## Examples

```pseudo title="Avoid"
let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  return orders.cancel(args.orderId, adminCredentials))
```

```pseudo title="Prefer"
let staleOrderRunIdentity = serviceIdentity("cancel-stale-orders", {
  allows: ["orders.cancel"],
})

let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  return orders.cancel(args.orderId, staleOrderRunIdentity))
```
