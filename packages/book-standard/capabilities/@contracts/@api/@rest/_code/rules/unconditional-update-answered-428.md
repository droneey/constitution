---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: rest-resource
with: []
tightens: null
---

Every `PUT`, `PATCH` or `DELETE` of an existing **REST resource** several callers may change is answered `428` when it carries no `If-Match`. Exempt: one its key decides before any other check: a repeat of an `Idempotency-Key` or of a creation's own **identifier**, answered from that key's record, or refused, never run, when it comes with other input.

## Why

A write that carries no tag is made on a read nobody can check, so a server that accepts it lets a client that never read the resource overwrite another's change — RFC 6585.

## Examples

```text title="Avoid"
PATCH /v1/orders/ord-7 HTTP/1.1
Content-Type: application/merge-patch+json

{ "note": "Ring twice" }

HTTP/1.1 200 OK
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
PATCH /v1/orders/ord-7 HTTP/1.1
Content-Type: application/merge-patch+json

{ "note": "Ring twice" }

HTTP/1.1 428 Precondition Required
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
