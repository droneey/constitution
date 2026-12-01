---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: long-operation
with: []
tightens: null
---

Every **long operation** answers its **call** at once with a **call handle**, never holding the **API request** open until it ends. It does so wherever the protocol of the **call** and its caller can follow a **call handle**, as the asynchronous request–reply pattern does. Its caller follows the handle for the **operation**'s state and its result.

## Why

A request held open for long work is cut by a proxy or a timeout, and its caller can neither learn the outcome nor retry safely — the asynchronous request–reply pattern.

## Examples

```pseudo title="Avoid"
function exportOrders(request, context)
  let file = buildOrdersExport(request.range, context)

  return { file }
```

```pseudo title="Prefer"
function exportOrders(request, context)
  let handle = createExportHandle()

  call exportJobs.enqueue({
    handle,
    range: request.range,
    ownerId: context.actor.userId,
  }, context)
  return { handle, state: "running" }
```
