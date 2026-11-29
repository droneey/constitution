---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: rest-resource}
with: []
tightens: null
---

Every `PUT`, `PATCH` or `DELETE` of a **REST resource** several callers may change honours `If-Match`. It answers `412` when the tag no longer matches. Exempt: a `DELETE` of a **REST resource** already gone, answered as its first `DELETE`, and an **API write** its key decides before any other check: a repeat of an `Idempotency-Key` or of a creation's own **identifier**, answered from that key's record or refused as a reused key.

## Why

A write made on a stale read otherwise overwrites the change between, and the tag is how HTTP carries the version read — RFC 9110.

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
