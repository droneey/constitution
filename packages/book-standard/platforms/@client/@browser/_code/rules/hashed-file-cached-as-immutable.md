---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: served-file}
with: []
tightens: null
---

Every **served file** named by the hash of its content is cached for good, served as `immutable`.

## Why

A hashed file never changes, so a browser that asks for it again spends a request on what it already holds.

## Examples

```text title="Avoid"
GET /assets/checkout-4f9c2a1b.js
Cache-Control: no-cache
```

```text title="Prefer"
GET /assets/checkout-4f9c2a1b.js
Cache-Control: public, max-age=31536000, immutable
```
