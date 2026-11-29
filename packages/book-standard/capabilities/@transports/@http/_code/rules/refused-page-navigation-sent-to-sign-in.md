---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: http-request}
with: [accounts]
tightens: null
---

Where an **operation** needs a verified identity, every **HTTP request** a browser sends to navigate to a **page** that the **operation** refuses for want of valid **credentials** is sent to a **sign-in**.

## Why

A person who opens a page without valid credentials can go on only by signing in, and a status the browser shows as an error page leaves them no way to.

## Examples

```text title="Avoid"
GET /orders
Accept: text/html
Cookie: __Host-session=expired...

HTTP/1.1 403 Forbidden
Content-Type: text/html; charset=utf-8
```

```text title="Prefer"
GET /orders
Accept: text/html
Cookie: __Host-session=expired...

HTTP/1.1 303 See Other
Location: /sign-in?return-to=%2Forders
```
