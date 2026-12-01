---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: openapi-document
with: []
tightens: contract-published-machine-readable
---

Every **REST API** publishes its **API contract** as an **OpenAPI document** of version 3.1 or later.

## Why

A contract in a format no standard tool reads gets no generated client and no check, so each caller writes its client by hand and drifts from the server unseen, and a version before 3.1 holds no full JSON Schema.

## Examples

```text title="Avoid"
swagger: "2.0"
info:
  title: Orders API
  version: 4.2.0
```

```text title="Prefer"
openapi: 3.1.1
info:
  title: Orders API
  version: 4.2.0
```
