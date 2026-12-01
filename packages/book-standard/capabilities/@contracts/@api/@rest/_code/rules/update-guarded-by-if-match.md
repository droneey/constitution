---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: changed
  concept: rest-resource
with: []
tightens: null
---

Every **REST resource** several callers may change is written by HTTP's conditional requests. It answers with an `ETag`. Every `PUT`, `PATCH` or `DELETE` of it honours `If-Match` and answers `412` when the tag no longer matches. One of an existing **REST resource** that carries no `If-Match` is answered `428`. Exempt: from the third and fourth sentences, a `DELETE` of a **REST resource** already gone, answered as its first `DELETE`, and an **API write** its key decides before any other check: a repeat of an `Idempotency-Key` or of a creation's own **identifier**, answered from that key's record, or refused, never run, when it comes with other input.

## Why

A write made on a stale read, or on no read anyone can check, overwrites the change between, and the tag is how HTTP carries the version read — RFC 9110 and RFC 6585.

## Examples

```text title="Avoid"
PATCH /v1/orders/ord-7 HTTP/1.1
Content-Type: application/merge-patch+json
If-Match: "v7"

{ "note": "Ring twice" }

HTTP/1.1 200 OK
ETag: "v9"
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

the change made in v8 is overwritten
```

```text title="Prefer"
PATCH /v1/orders/ord-7 HTTP/1.1
Content-Type: application/merge-patch+json
If-Match: "v7"

{ "note": "Ring twice" }

HTTP/1.1 412 Precondition Failed
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
