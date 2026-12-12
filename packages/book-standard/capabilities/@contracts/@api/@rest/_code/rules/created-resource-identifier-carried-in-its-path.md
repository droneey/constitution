---
level: should
fact-type: call-carries-value
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Every REST creation whose caller sends the **identifier** of what it creates carries
that **identifier** in its **path**.

## Why

An identifier carried in the body leaves the path naming a collection,
so the request reads to every client and proxy as a creation that is not repeatable,
and is not retried.

## Examples

```text title="Avoid"
POST /v1/orders HTTP/1.1
Content-Type: application/json

{ "id": "ord-7", "lines": [{ "sku": "MUG-12", "quantity": 2 }] }
```

```text title="Prefer"
PUT /v1/orders/ord-7 HTTP/1.1
Content-Type: application/json

{ "lines": [{ "sku": "MUG-12", "quantity": 2 }] }
```
