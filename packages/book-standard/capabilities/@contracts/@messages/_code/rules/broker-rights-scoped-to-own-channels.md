---
level: must
fact-type: credential-carries-permission
about: {role: credential, concept: credential}
with: []
tightens: credential-has-least-privilege
---

Every **program**'s **credential** for the **message broker** writes only the **message channels** it publishes to and reads only those it consumes.

## Why

A credential that reaches every message channel lets one compromised program read every message and forge any other's — least privilege.

## Examples

```text title="Avoid"
shipping-service
  write:  *
  read:   *
```

```text title="Prefer"
shipping-service
  write:  shipping.shipment-dispatched
  read:   orders.order-paid
```
