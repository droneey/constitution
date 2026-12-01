---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: page
with: []
tightens: null
---

No uploaded file is ever opened as a **page** of the **program**'s own **origin**. A file a **person** uploaded is served from a registrable domain other than the **program**'s, or with `Content-Disposition: attachment` or `Content-Security-Policy: sandbox`.

## Why

An uploaded SVG image or markup page opened from the program's origin, or from a sibling host of its site, runs its script with every visitor's session.

## Examples

```text title="Avoid"
GET https://shop.example/uploads/receipt.svg

HTTP/1.1 200 OK
Content-Type: image/svg+xml
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
GET https://shop.example/uploads/receipt.svg

HTTP/1.1 200 OK
Content-Type: image/svg+xml
Content-Disposition: attachment; filename="receipt.svg"
Content-Security-Policy: sandbox
Cache-Control: private, no-cache
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
