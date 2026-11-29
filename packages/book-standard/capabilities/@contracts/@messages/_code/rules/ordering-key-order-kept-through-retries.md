---
level: must
fact-type: call-carries-value
about: {role: value, concept: message}
with: []
tightens: null
---

Every publisher's **messages** of one **ordering key** reach the **message broker** in the order it sent them, a retried send included. It sends each only once the **message broker** confirmed the one before, or through a **client** the **message broker** keeps in order across its **retries**.

## Why

A publisher that sends one key's messages side by side, or the next before the last is confirmed, reorders them whenever one send is retried, and its message consumers then apply a later change before an earlier one.

## Examples

```pseudo title="Avoid"
for message in listChanges(order) in parallel
  call publishConfirmed(message, { orderingKey: order.id }, context)
```

```pseudo title="Prefer"
for message in listChanges(order)
  call publishConfirmed(message, { orderingKey: order.id }, context)
```
