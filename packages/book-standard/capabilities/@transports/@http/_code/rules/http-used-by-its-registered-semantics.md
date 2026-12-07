---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: http-method
with: []
tightens: null
---

Every **HTTP method**, **status** and caching header is used in the meaning RFC 9110, RFC 9111 and the IANA registry give it. A safe **HTTP method** changes no **state**, and no **failure** travels under a success **status** nor a success under a **failure**'s. Every **answer** to a `GET` states its `Cache-Control`. Every **answer** names in `Vary` every **request** header it depends on, such as `Origin` wherever `Access-Control-Allow-Origin` is not `*`, and `Accept-Language` or `Accept` wherever they choose the **message body**. Every **value** for which a registered HTTP field exists, such as `Retry-After` or `Location`, travels in that field, never in a field of the API's own or in the **message body** alone. Where an **operation** needs a verified identity, a **request** refused for want of valid **credentials** is answered `401` with a `WWW-Authenticate` challenge. A **request** whose valid **credentials** lack the right is answered `403`, unless its object is answered to that caller as not found. Exempt: a success **status** on an **answer** inside which a protocol carried over HTTP reports a **failure**; and a **request** a browser sends to navigate to a page, which the `401` sentence spares.

## Why

Callers, proxies, caches and retrying libraries act on the method, the status and the caching headers alone, so a misused one is cached, retried or reported wrong — RFC 9110 and RFC 9111.

## Examples

```text title="Avoid"
GET /orders/42/cancel

HTTP/1.1 200 OK
Cache-Control: no-store
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
POST /orders/42/cancellation

HTTP/1.1 201 Created
Location: /orders/42/cancellation
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
