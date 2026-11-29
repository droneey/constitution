---
level: should
fact-type: call-carries-value
about: {role: value, concept: idempotency-key}
with: []
tightens: null
---

Every REST **API write**'s **idempotency key** travels in the `Idempotency-Key` header. Exempt: a creation's own **identifier**.

## Why

A key carried where each API chooses is handled differently by every client and proxy — the IETF's Idempotency-Key header draft.

## Examples

```text title="Avoid"
POST /v1/orders/ord-7/payments HTTP/1.1
Content-Type: application/json

{ "amount": "48.00", "currency": "EUR", "requestKey": "pay-2026-11-08-0042" }
```

```text title="Prefer"
POST /v1/orders/ord-7/payments HTTP/1.1
Content-Type: application/json
Idempotency-Key: "pay-2026-11-08-0042"

{ "amount": "48.00", "currency": "EUR" }
```
