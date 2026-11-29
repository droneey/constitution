---
level: should
fact-type: occurrence-has-quality
about: {role: occurrence, concept: request}
with: []
tightens: null
---

Every REST **request** refused as a reused key is answered `422`, whether that key is its `Idempotency-Key` or a creation's own **identifier**.

## Why

A reused key answered with a status of the API's own is handled differently by every client — the IETF's Idempotency-Key header draft.

## Examples

```text title="Avoid"
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "https://api.shop.example.com/problems/idempotency-key.reused",
  "status": 400,
  "instance": "urn:occurrence:occ_91c4e7a02f"
}
```

```text title="Prefer"
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "type": "https://api.shop.example.com/problems/idempotency-key.reused",
  "status": 422,
  "instance": "urn:occurrence:occ_91c4e7a02f"
}
```
