---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: http-answer
with:
- accounts
tightens: caller-shaped-result-never-served-from-a-cache-to-another
---

Every **HTTP answer** shaped by its caller, such as one of their own data, their rights or their tenant, sets `Cache-Control: private` or `no-store`. No **shared cache** in front of the server, such as a content delivery network's or a proxy's, is given a rule that stores such an **answer**.

## Why

With no directive a shared cache may keep one caller's answer and serve it to the next.

## Examples

```text title="Avoid"
GET /me/orders
Cookie: session=9f2c...

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: max-age=60
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET /me/orders
Cookie: session=9f2c...

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: private, max-age=60
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
