---
level: must
fact-type: run-grant-bounds-occurrence
about: {role: occurrence, concept: consequential-tool-call}
with: []
tightens: null
---

Every **consequential tool call** of an **unattended run** runs only within its **run grant**.

## Why

No person approves a call of an unattended run, so a call outside its run grant acts on the language model's word alone, on whatever steered the model.

## Examples

```pseudo title="Avoid"
let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  return orders.cancel(args.orderId, run.serviceIdentity))
```

```pseudo title="Prefer"
let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  if not run.grant.allows("cancel_order", args) then
    return toolRefused("outside the run grant")

  return orders.cancel(args.orderId, run.serviceIdentity))
```
