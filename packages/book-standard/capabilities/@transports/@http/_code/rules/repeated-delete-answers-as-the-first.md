---
level: must
fact-type: function-returns-value
about: {role: value, concept: answer}
with: []
tightens: null
---

Every `DELETE` of a resource that is already gone gets the **answer** the first `DELETE` of it would have got. That **answer** is never `404`, nor `412` for a condition that `DELETE` carries. Exempt: a repeat that carries an **idempotency key** already seen, answered from that key's record before any other check.

## Why

A caller, or the library it calls through, repeats a `DELETE` whose first answer it lost, and a `404`, or the `412` an `If-Match` with nothing left to match gets, then reads as the failure of a delete that succeeded, so it reports an error for what is done or tries again what cannot change — RFC 9110 lets a server whose change is already made answer a failed condition with success.

## Examples

```text title="Avoid"
DELETE /carts/7/items/3

HTTP/1.1 204 No Content
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

DELETE /carts/7/items/3

HTTP/1.1 404 Not Found
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
DELETE /carts/7/items/3

HTTP/1.1 204 No Content
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

DELETE /carts/7/items/3

HTTP/1.1 204 No Content
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
