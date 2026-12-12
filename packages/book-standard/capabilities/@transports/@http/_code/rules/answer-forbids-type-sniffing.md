---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: answer
with: []
tightens: null
---

Every **answer** carries `X-Content-Type-Options: nosniff`.
Every **answer** with a **message body** carries its exact `Content-Type`.

## Why

A browser that guesses an answer's type from its content runs as a page
or a script what the server declared as data.

## Examples

```text title="Avoid"
GET /invoices/42/note

HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

```text title="Prefer"
GET /invoices/42/note

HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
