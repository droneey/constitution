---
level: must
fact-type: occurrence-makes-artefact
about:
  role: occurrence
  concept: consequential-tool-call
with: []
tightens: null
---

Every **consequential tool call** an **unattended run** makes within its **run grant** is recorded, **call** by **call**.

## Why

No person saw the call when it ran, so a call left unrecorded cannot be checked against the grant, answered for or undone.

## Examples

```pseudo title="Avoid"
let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  if not run.grant.allows("cancel_order", args) then
    return toolRefused("outside the run grant")

  return orders.cancel(args.orderId, run.serviceIdentity))
```

```pseudo title="Prefer"
let cancelStaleOrder = modelTool("cancel_order", function(args, run)
  if not run.grant.allows("cancel_order", args) then
    return toolRefused("outside the run grant")

  call toolCallLog.record({
    runId: run.id,
    grantId: run.grant.id,
    tool: "cancel_order",
    arguments: args,
    at: clock.readTime(),
  })
  return orders.cancel(args.orderId, run.serviceIdentity))
```
