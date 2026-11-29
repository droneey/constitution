---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: rest-resource}
with: []
tightens: null
---

Every **REST resource** several callers may change answers with an `ETag`.

## Why

A caller with no tag of what it read has nothing to make its write conditional on, so its write lands over whatever changed since — RFC 9110.

## Examples

```text title="Avoid"
GET /v1/orders/ord-7 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "id": "ord-7", "status": "open", "note": "Leave at the door" }
```

```text title="Prefer"
GET /v1/orders/ord-7 HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
ETag: "v7"
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{ "id": "ord-7", "status": "open", "note": "Leave at the door" }
```
