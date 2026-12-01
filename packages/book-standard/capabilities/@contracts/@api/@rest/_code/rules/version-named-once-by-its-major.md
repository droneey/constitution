---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: rest-api
with: []
tightens: null
---

Every **REST API** names its major version once, at the head of every **path**, from its first release. No header, parameter or other part of a **request** names it. A new major version comes only with a breaking change.

## Why

A version named in a header or a parameter is invisible in logs, cache keys, routes and links, so a cache serves one version's answer for another.

## Examples

```text title="Avoid"
GET /orders/ord-7 HTTP/1.1
Api-Version: 2
```

```text title="Prefer"
GET /v2/orders/ord-7 HTTP/1.1
```
