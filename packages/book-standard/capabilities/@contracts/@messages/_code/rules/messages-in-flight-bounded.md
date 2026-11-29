---
level: must
fact-type: code-holds-resource
about: {role: holder, concept: message-consumer}
with: []
tightens: null
---

Every **message consumer** holds at most a set number of **messages** at once. Its prefetch, its batch and its concurrency are each set explicitly, never left at the **client**'s default, and it takes no more until one is settled.

## Why

A client's default is often unbounded, so a backlog floods one instance's memory and starves the others, while a bound is how the queue pushes back — backpressure.

## Examples

```pseudo title="Avoid"
call broker.subscribe("orders.order-paid", onOrderPaid)
```

```pseudo title="Prefer"
call broker.subscribe("orders.order-paid", onOrderPaid, {
  prefetch: 20,
  batchSize: 10,
  concurrency: 4,
})
```
