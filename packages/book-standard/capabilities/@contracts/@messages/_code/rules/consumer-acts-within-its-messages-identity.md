---
level: must
fact-type: code-uses-value
about:
  role: code
  concept: message-consumer
with:
- accounts
tightens: null
---

Every **message consumer** acts by the identity its **message** carries, never by the wider rights of its own service identity alone. It checks **access** by that identity, such as an **account**'s. Where the **program** serves several tenants, it scopes every **read** and **write** by the tenant its **message** carries, such as the tenant of the **account** that caused it, never by the wider reach of its own service identity.

## Why

The message consumer's own identity holds every right its work may need and can reach every tenant, so a check made or a read or write scoped by it alone passes work the person who caused it had no right to, in tenants they never belonged to — least privilege.

## Examples

```pseudo title="Avoid"
function onIssueRefund(message, context)
  let invoice = invoices.findByOrder(message.orderId, serviceIdentity)
  ...
```

```pseudo title="Prefer"
function onIssueRefund(message, context)
  let invoice = invoices.findByOrder(message.actor.tenantId, message.orderId, context)
  ...
```
