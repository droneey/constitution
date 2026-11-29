---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: request}
with: []
tightens: null
---

Every REST repeat that arrives while the first **request** of its **idempotency key** still runs is answered `409`.

## Why

A repeat that arrives while the first still runs, answered with a status of the API's own, is handled differently by every client — the IETF's Idempotency-Key header draft.

## Examples

```text title="Avoid"
POST /v1/orders/ord-7/payments HTTP/1.1
Idempotency-Key: "pay-2026-11-08-0042"

HTTP/1.1 425 Too Early
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "https://api.shop.example.com/problems/idempotency-key.in-progress",
  "status": 425,
  "instance": "urn:occurrence:occ_3d7f0b9e15"
}
```

```text title="Prefer"
POST /v1/orders/ord-7/payments HTTP/1.1
Idempotency-Key: "pay-2026-11-08-0042"

HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "https://api.shop.example.com/problems/idempotency-key.in-progress",
  "status": 409,
  "instance": "urn:occurrence:occ_3d7f0b9e15"
}
```
