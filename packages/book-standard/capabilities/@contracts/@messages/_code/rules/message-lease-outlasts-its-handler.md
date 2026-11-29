---
level: must
fact-type: value-has-measure
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message**'s lease, such as a visibility **timeout**, a **lock** or an acknowledgement **deadline**, outlasts its **handler**. The **message** is never delivered again while its first delivery is still at work: the **handler** runs under a **timeout** shorter than the lease, or extends the lease while it works.

## Why

A lease that expires mid-work hands the message to a second message consumer, and two copies then run at once, past every check made before either committed.

## Examples

```pseudo title="Avoid"
call broker.subscribe("invoices.render-invoice", renderInvoice, {
  ackDeadline: 30 seconds,
})  # renderInvoice runs unbounded, past the lease
```

```pseudo title="Prefer"
call broker.subscribe("invoices.render-invoice", onRenderInvoice, {
  ackDeadline: 60 seconds,
})

function onRenderInvoice(message, context)
  return withTimeout(45 seconds, () => renderInvoice(message, context))
```
