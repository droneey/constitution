---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: partial-update}
with: []
tightens: null
---

Every **partial update** of a **REST resource** is a `PATCH` in JSON Merge Patch (RFC 7396) or with a field mask naming what it sets.

## Why

A partial update whose body replaces the fields it does not mention erases what another caller wrote.

## Examples

```text title="Avoid"
PUT /v1/customers/cus-1 HTTP/1.1
Content-Type: application/json
If-Match: "v7"

{ "email": "ann@example.com" }

phone and address are erased
```

```text title="Prefer"
PATCH /v1/customers/cus-1 HTTP/1.1
Content-Type: application/merge-patch+json
If-Match: "v7"

{ "email": "ann@example.com", "phone": null }
```
