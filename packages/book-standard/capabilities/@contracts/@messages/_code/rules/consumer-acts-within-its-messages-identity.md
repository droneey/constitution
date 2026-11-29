---
level: must
fact-type: code-uses-value
about: {role: code, concept: message-consumer}
with: [accounts]
tightens: null
---

Where the **program** serves several tenants, every **message consumer** scopes every **read** and **write** by the tenant its **message** carries, such as the tenant of the **account** that caused it. It never scopes them by the wider reach of its own service identity.

## Why

The message consumer's own identity can reach every tenant, so a read or a write scoped by it alone reaches tenants the person who caused the work never belonged to — least privilege.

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
